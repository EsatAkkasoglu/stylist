// A style card's sample film: poster at rest; after DWELL_MS of mouse hover a 6 s silent loop plays over it (one at a
// time on the page, its download aborted when the pointer leaves); the "İzle" button opens the whole film.
// Nothing but the poster (≈20 KB, lazy) is requested until the hover has rested.
// Posters: the first row eager + fetchpriority high (LCP), the rest native lazy. ponytail: no fetchpriority="low" on those:
// Chrome starts images low and boosts the visible ones, "low" would block that boost. No IntersectionObserver for the loop:
// it only exists under a resting mouse, and a wheel scroll fires pointerleave (e2e checks it), so it never plays off-screen.
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { cn } from "../../lib/cn";
import { PaletteField } from "./PaletteField";
import { claimPlayback, DWELL_MS, hoverPreviewAllowed, type Preview } from "./preview";

const mmss = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : "");

export function PreviewMedia({ p, slug, name, armed, eager = false, onPlay }: {
  p: Preview; slug: string; name: string; armed: boolean; eager?: boolean; onPlay: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "wait" | "live" | "playing">("idle");
  const [noPoster, setNoPoster] = useState(false);   // poster unreachable: the palette stands in
  const video = useRef<HTMLVideoElement>(null);

  // hover rests DWELL_MS -> live; leaving at any point -> idle
  useEffect(() => {
    if (!armed || !hoverPreviewAllowed()) { setPhase("idle"); return; }
    setPhase("wait");
    const t = window.setTimeout(() => setPhase("live"), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [armed]);

  // while live: hold the page's single playback slot; on the way out stop and abort the download
  const live = phase === "live" || phase === "playing";
  useEffect(() => {
    if (!live) return;
    const release = claimPlayback(() => setPhase("idle"));
    const v = video.current;
    return () => {
      release();
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    };
  }, [live]);

  return (
    <div className="relative m-2 mb-0 shrink-0 overflow-hidden rounded-[11px] bg-ink-2">
      <div className="relative aspect-video">
        {noPoster
          ? <PaletteField slug={slug} className="absolute inset-0" />
          : <img src={p.poster} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" width={640} height={360} onError={() => setNoPoster(true)} className="absolute inset-0 size-full object-cover" />}
        {live && (
          <video ref={video} src={p.loop} muted loop playsInline autoPlay preload="auto" aria-hidden tabIndex={-1}
            onPlaying={() => setPhase("playing")}
            className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300", phase === "playing" ? "opacity-100" : "opacity-0")} />
        )}
        {phase === "wait" && (
          <motion.span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white/85"
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: DWELL_MS / 1000, ease: "linear" }} />
        )}
        {p.dub && p.lang !== "en" && <span className="absolute top-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">Türkçe ses</span>}
        {/* a sibling of the card's stretched title button (z-[1]), above it: two separate controls, never nested */}
        <button type="button" onClick={onPlay}
          className="absolute right-2 bottom-2 z-[2] inline-flex h-8 items-center gap-1.5 rounded-full bg-black/60 pr-3 pl-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-[opacity,background-color] hover:bg-black/75 focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
          <Play className="size-3.5 fill-current" aria-hidden />İzle{p.dur ? ` · ${mmss(p.dur)}` : ""}
          <span className="sr-only">, örnek film: {name}</span>
        </button>
      </div>
      <PaletteField slug={slug} layoutId={`pal-${slug}`} className="h-1.5" />
    </div>
  );
}
