// The whole sample film in a dark room over the page: native controls (incl. full screen), subtitle tracks (our own
// English films: English on by default, Turkish second; legacy dubs: Turkish), and for legacy films the CC BY credit
// they require, with what Stylist changed.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { ChevronRight, Maximize, RotateCcw, X } from "lucide-react";
import { useModalFocus } from "../inspector/dialog";
import { claimPlayback, LEMO_CREDIT, type Preview } from "./preview";

type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function FilmPlayer({ p, name, onClose }: { p: Preview; name: string; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const video = useRef<FsVideo>(null);
  const [failed, setFailed] = useState(false);   // network, or the r2.dev address rate-limiting
  const [attempt, setAttempt] = useState(0);
  useModalFocus(panel, true, onClose);

  useEffect(() => {
    const release = claimPlayback(() => video.current?.pause());   // a hover loop elsewhere stops; this one owns the slot
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { release(); document.body.style.overflow = prev; };
  }, []);

  // iPhone Safari has no element full screen, only the video's own
  const fullscreen = () => { const v = video.current; if (!v) return; if (v.requestFullscreen) void v.requestFullscreen(); else v.webkitEnterFullscreen?.(); };

  return createPortal(
    <div className="stage fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6">
      <motion.div className="absolute inset-0 bg-[#0f0d0b]/92" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} aria-hidden />
      <motion.div ref={panel} role="dialog" aria-modal="true" aria-label={`Örnek film: ${name}`}
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
        className="relative flex max-h-full w-full max-w-5xl flex-col gap-3 overflow-y-auto text-bone">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">{name}</p>
            <p lang="en" className="truncate text-sm text-bone-2">{p.film}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button type="button" onClick={fullscreen} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-bone-2 transition-colors hover:bg-white/10 hover:text-bone">
              <Maximize className="size-4" aria-hidden />Tam ekran
            </button>
            <button type="button" onClick={onClose} aria-label="Kapat (Esc)" title="Kapat (Esc)" data-autofocus
              className="inline-flex size-9 items-center justify-center rounded-full text-bone-2 transition-colors hover:bg-white/10 hover:text-bone">
              <X className="size-4" />
            </button>
          </div>
        </div>
        {/* crossOrigin: the films live on R2; a cross-origin subtitle track only loads in CORS mode */}
        <div className="relative">
          <video key={attempt} ref={video} src={p.full} poster={p.poster} controls autoPlay playsInline preload="metadata" crossOrigin="anonymous"
            onError={() => setFailed(true)} onPlaying={() => setFailed(false)}
            className="aspect-video w-full rounded-xl bg-black">
            {p.tracks.map(t => <track key={t.lang} kind="subtitles" srcLang={t.lang} label={t.label} src={t.src} default={t.default} />)}
          </video>
          {failed && (
            <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-black/80 text-center">
              <p className="text-sm text-bone">Film şu an yüklenemedi.</p>
              <button type="button" onClick={() => { setFailed(false); setAttempt(a => a + 1); }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-sm text-bone transition-colors hover:bg-white/20">
                <RotateCcw className="size-4" aria-hidden />Tekrar dene
              </button>
            </div>
          )}
        </div>
        <div className="text-xs leading-relaxed text-bone-3">
          {p.lang ? <p>Örnek film: AstroCom Stylist ile kodla yapıldı.</p> : p.dub && <p>Türkçe seslendirme yapay zekâ ile üretildi.</p>}
          {/* legacy films: the CC BY 4.0 credit (author, licence, link, changes) stays complete, in the DOM, behind the closed disclosure */}
          {(p.credits || !p.lang) && (
            <details className="group mt-1.5">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 select-none hover:text-bone [&::-webkit-details-marker]:hidden">
                <ChevronRight aria-hidden className="size-3.5 transition-transform group-open:rotate-90" />Filmin kaynakları
              </summary>
              {!p.lang && <p className="mt-1.5 text-bone-2">
                Örnek film: <a href={LEMO_CREDIT.repo} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-bone">{LEMO_CREDIT.author}</a>,{" "}
                <a href={LEMO_CREDIT.licenceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-bone">{LEMO_CREDIT.licence}</a>.
                {p.dub ? " Değiştirildi: Türkçe seslendirme (yapay zekâ ile üretildi) ve altyazı eklendi, 720p'ye kodlandı." : p.subs ? " Değiştirildi: Türkçe altyazı eklendi, 720p'ye kodlandı." : " Değiştirildi: 720p'ye kodlandı."} Ekrandaki yazılar özgün filmdeki gibidir.
              </p>}
              {p.credits && <pre lang="en" className="mt-1.5 font-sans text-xs whitespace-pre-wrap text-bone-2">{p.credits}</pre>}
            </details>
          )}
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
