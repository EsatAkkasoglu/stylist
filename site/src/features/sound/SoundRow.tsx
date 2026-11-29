// One search_sfx result: play, clean title + mono meta, waveform; cue copy and exclude stay quiet; measurements fold away.
import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Ban, Braces, Check, ChevronDown, Pause, Play } from "lucide-react";
import type { SfxHit } from "../../mcp/types";
import { fmtMs } from "../../mcp/parse";
import { PUBLIC_ENDPOINT } from "../../mcp/client";
import { copyText } from "../../lib/clipboard";
import { cn } from "../../lib/cn";
import { hue } from "../../data/tools";
import { Badge, Button } from "../../ui";
import { brightnessLabel, cleanTitle, creditNote, cueJson, extractPeaks, fmtDb, fmtHz, isCc0, ONSET_LABEL, onsetOf, roleLabel, seededPeaks } from "./audio";

const BINS = 160;
// token colours (tokens.css) for the light page: canvas cannot read Tailwind classes.
// played = signal, rest = bone-3 at 70% (3:1+ on ink-1), not yet decoded = faint bone-3, playhead = bone
const C_SIGNAL = "#ff5a1f", C_IDLE = "rgb(100 92 83 / 0.7)", C_GHOST = "rgb(100 92 83 / 0.25)", C_HEAD = "#1a1714";

// ponytail: module cache, decoded peaks live for the session (160 floats per sound); failures stay cached so a bad file is fetched once
const peakCache = new Map<string, Promise<number[]>>();
function loadPeaks(url: string): Promise<number[]> {
  let p = peakCache.get(url);
  if (!p) {
    p = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      // OfflineAudioContext decodes without opening an audio device, so nothing to close or resume
      const ctx = new OfflineAudioContext(1, 1, 44100);
      const audio = await ctx.decodeAudioData(buf);
      return extractPeaks(audio.getChannelData(0), BINS);
    })();
    peakCache.set(url, p);
  }
  return p;
}

type Wave = "idle" | "loading" | "ready" | "failed";

function draw(canvas: HTMLCanvasElement, peaks: number[], progress: number, wave: Wave) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const dpr = window.devicePixelRatio || 1;
  ctx.clearRect(0, 0, w, h);
  const px = progress * w;
  if (wave === "failed") {   // no waveform: a plain progress track
    const y = Math.round(h / 2 - dpr);
    ctx.fillStyle = C_GHOST; ctx.fillRect(0, y, w, 2 * dpr);
    ctx.fillStyle = C_SIGNAL; ctx.fillRect(0, y, px, 2 * dpr);
  } else {
    const bar = 2 * dpr, gap = 1 * dpr, n = Math.max(1, Math.floor((w + gap) / (bar + gap)));
    const mid = h / 2;
    for (let i = 0; i < n; i++) {
      const a = Math.floor((i * peaks.length) / n), b = Math.max(a + 1, Math.floor(((i + 1) * peaks.length) / n));
      let v = 0;
      for (let j = a; j < b; j++) v = Math.max(v, peaks[j] ?? 0);
      const bh = Math.max(dpr, v * (h - 2 * dpr));
      const x = i * (bar + gap);
      ctx.fillStyle = wave !== "ready" ? C_GHOST : x + bar <= px ? C_SIGNAL : C_IDLE;
      ctx.fillRect(x, mid - bh / 2, bar, bh);
    }
  }
  if (progress > 0 && progress < 1) { ctx.fillStyle = C_HEAD; ctx.fillRect(Math.round(px), 0, dpr, h); }
}

function Chip({ k, v, title }: { k: string; v: string; title?: string }) {
  return (
    <div title={title} className="flex items-baseline gap-2">
      <dt className="text-[13px] text-bone-3">{k}</dt>
      <dd className="font-mono text-[13px] text-bone">{v}</dd>
    </div>
  );
}

export interface SoundRowProps {
  hit: SfxHit;
  reduced: boolean;
  /** called before playback starts, so the view can stop the previous sound */
  onStart: (el: HTMLAudioElement) => void;
  onExclude: (id: string) => void;
}

export const SoundRow = memo(function SoundRow({ hit, reduced, onStart, onExclude }: SoundRowProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [wave, setWave] = useState<Wave>("idle");
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const [audioError, setAudioError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const onset = onsetOf(hit.attack_ms);
  const placeholder = useMemo(() => seededPeaks(hit.id, BINS, onset), [hit.id, onset]);
  const src = hit.url;
  const cue = useMemo(() => cueJson(hit, PUBLIC_ENDPOINT), [hit]);
  const tipId = `cue-tip-${hit.id}`;
  const moreId = `sfx-more-${hit.id}`;
  const title = cleanTitle(hit.title);

  const progress = () => {
    const a = audioRef.current;
    return a && Number.isFinite(a.duration) && a.duration > 0 ? a.currentTime / a.duration : 0;
  };
  const redraw = useCallback(() => {
    const c = canvasRef.current;
    if (c) draw(c, peaks ?? placeholder, progress(), wave);
  }, [peaks, placeholder, wave]);

  // canvas backing store follows its CSS size × devicePixelRatio
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const r = c.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [redraw]);

  // playhead: rAF while playing; with reduced motion only the media element's own timeupdate ticks (~4 Hz)
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    cancelAnimationFrame(raf.current);
    const tick = () => { redraw(); if (!a.paused) raf.current = requestAnimationFrame(tick); };
    if (playing && !reduced) raf.current = requestAnimationFrame(tick);
    a.addEventListener("timeupdate", redraw);
    a.addEventListener("seeked", redraw);
    return () => { cancelAnimationFrame(raf.current); a.removeEventListener("timeupdate", redraw); a.removeEventListener("seeked", redraw); };
  }, [playing, reduced, redraw]);

  useEffect(() => () => { audioRef.current?.pause(); }, []);

  const ensurePeaks = useCallback(() => {
    if (!src || wave !== "idle") return;
    setWave("loading");
    loadPeaks(src).then(p => { setPeaks(p); setWave("ready"); }, () => setWave("failed"));
  }, [src, wave]);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a || !src) return;
    ensurePeaks();
    onStart(a);
    setAudioError(false);
    a.play().catch((e: unknown) => { if ((e as Error).name !== "AbortError") setAudioError(true); });
  }, [ensurePeaks, onStart, src]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play(); else a.pause();
  }, [play]);

  const seekTo = (frac: number) => {
    const a = audioRef.current;
    if (!a) return;
    if (Number.isFinite(a.duration) && a.duration > 0) a.currentTime = Math.min(a.duration, Math.max(0, frac * a.duration));
    redraw();
  };

  const onWavePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!src) return;
    const r = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - r.left) / r.width;
    const a = audioRef.current;
    if (a && a.paused) {
      // seek once metadata is known (first play loads it)
      if (!Number.isFinite(a.duration)) a.addEventListener("loadedmetadata", () => seekTo(frac), { once: true });
      play();
    }
    seekTo(frac);
  };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || !src) return;   // buttons inside handle their own keys
    if (e.key === " ") { e.preventDefault(); toggle(); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); seekTo(progress() + (e.key === "ArrowRight" ? 0.1 : -0.1)); }
  };

  const copyCue = async () => { if (await copyText(cue)) { setCopied(true); setTimeout(() => setCopied(false), 1400); } };

  const cc0 = isCc0(hit.license);
  const desc = hit.description.trim();
  const tint = `color-mix(in oklab, ${hue("sound")} 12%, transparent)`;

  return (
    <article
      tabIndex={0}
      onKeyDown={onKey}
      onPointerEnter={ensurePeaks}
      onFocus={ensurePeaks}
      aria-label={`${title}, ${roleLabel(hit.role)}, ${fmtMs(hit.duration_ms)}`}
      aria-keyshortcuts={src ? "Space ArrowLeft ArrowRight" : undefined}
      className={cn("surface grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 p-4 transition-colors sm:p-5", playing && "border-signal/40")}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={!src}
        aria-pressed={playing}
        aria-label={!src ? "Yerel dosya: tarayıcıda çalınamaz" : playing ? `Durdur: ${title}` : `Çal: ${title}`}
        style={playing ? undefined : { background: tint, color: hue("sound") }}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,box-shadow,transform] duration-150 active:scale-95 disabled:opacity-40",
          playing ? "bg-signal text-bone" : "hover:shadow-[inset_0_0_0_1.5px_currentColor]",
        )}
      >
        {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="ml-0.5 size-4" fill="currentColor" />}
      </button>

      <div className="min-w-0">
        <h3 className="line-clamp-2 text-base font-semibold tracking-[-0.01em] break-words text-bone" title={hit.title}>{title}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-bone-3">
          <span className="text-bone-2" title={hit.role}>{roleLabel(hit.role)}</span>
          <span aria-hidden>·</span>
          <span className="font-mono">{fmtMs(hit.duration_ms)}</span>
          <span aria-hidden>·</span>
          <span className="font-mono">{hit.id}</span>
          {!cc0 && <Badge tone="think" className="uppercase" title={creditNote(hit)}>{hit.license}</Badge>}
        </p>

        <div onPointerDown={onWavePointer} className={cn("relative mt-4 h-10", src && "cursor-pointer")} aria-hidden>
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
        </div>
        {wave === "failed" && <p className="mt-1.5 text-xs text-bone-3">Dalga formu çözülemedi, ses yine çalar.</p>}
        {!src && hit.path && <p className="mt-1.5 break-all font-mono text-xs text-bone-2">Yerel yol: {hit.path}</p>}
        {audioError && <p role="alert" className="mt-1.5 text-[13px] text-alarm">Dosya çalınamadı. Bağlantıyı ya da dosya yolunu kontrol edin.</p>}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Button size="sm" variant="ghost" className="-ml-3" aria-expanded={open} aria-controls={moreId} onClick={() => setOpen(o => !o)}
            icon={<ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />}>
            Ölçümler
          </Button>
          <div className="-mr-3 flex items-center">
            <div className="group/cue relative">
              <Button size="sm" variant="ghost" onClick={copyCue} aria-describedby={tipId}
                icon={copied ? <Check className="size-3.5 text-live" /> : <Braces className="size-3.5" />}>
                <span aria-live="polite">{copied ? "Kopyalandı" : "Cue JSON"}</span>
              </Button>
              <div id={tipId} role="tooltip"
                className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 w-72 max-w-[calc(100vw-48px)] rounded-[10px] border border-line-strong bg-ink-1 p-3 text-left text-xs leading-relaxed text-bone-2 opacity-0 shadow-lift transition-opacity duration-150 group-hover/cue:opacity-100 group-focus-within/cue:opacity-100">
                <code className="mb-1.5 block break-all font-mono text-[11px] text-bone">{cue}</code>
                <span className="font-mono text-bone">audio/mix_pro.py</span> için bir cue: <code className="font-mono text-bone">t</code> sesin
                saniyesi (sahnenize göre değiştirin), <code className="font-mono text-bone">role</code> seviyeyi seçer,
                {" "}<code className="font-mono text-bone">file</code> miksten önce projeye indirilecek dosya.
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onExclude(hit.id)} icon={<Ban className="size-3.5" />}
              title="Bu sesi kullandım: sonraki aramalarda exclude_ids ile dışarıda kalsın">
              Hariç tut
            </Button>
          </div>
        </div>

        <div id={moreId} hidden={!open} className="mt-2 border-t border-line pt-4">
          <div className="flex flex-col gap-3">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
              <Chip k="Atak" v={`${fmtMs(Math.round(hit.attack_ms * 10) / 10)} · ${ONSET_LABEL[onset]}`} title="keskin < 20 ms < yumuşak < 150 ms < kabaran" />
              <Chip k="Parlaklık" v={brightnessLabel(hit.brightness)} />
              <Chip k="Spektral merkez" v={fmtHz(hit.spectral_centroid_hz)} title="yükseldikçe ses parlaklaşır" />
              <Chip k="Müziğin üstü" v={fmtDb(hit.level_db_over_music)} title="mix_pro.py'nin bu rol için önerdiği seviye, müzik yatağına göre" />
              <Chip k="Lisans" v={`${hit.license.toUpperCase()} · ${creditNote(hit)}`} />
            </dl>
            {desc && <p className="max-w-[65ch] text-[13px] leading-relaxed text-bone-2">{desc}</p>}
            {hit.tags.length > 0 && <p className="font-mono text-xs break-words text-bone-3">{hit.tags.join(" · ")}</p>}
          </div>
        </div>
      </div>

      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={e => { e.currentTarget.currentTime = 0; setPlaying(false); }}
          onError={() => { setAudioError(true); setPlaying(false); }}
        />
      )}
    </article>
  );
});
