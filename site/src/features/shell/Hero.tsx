// The overview's opening, one idea per screen: a headline whose style count comes from list_styles, one sentence,
// one primary action. The 3D router sits on a dark stage card beside it (the scene is additive light, so it needs
// a dark room even on the light page). Stats and the endpoint live in the status bar and the Bağlan view.
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { animate, motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { sceneState, ui, useStore } from "../../state/store";
import { useReducedMotionPref, useToolQuery } from "../../state/hooks";
import { parseStyles } from "../../mcp/parse";
import { listVariants, itemVariants } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { Button, Skeleton } from "../../ui";

const RouterScene = lazy(() => import("../scene/RouterScene"));

const scrollToWorkspace = () => document.getElementById("workspace")?.scrollIntoView({ block: "start" });

/** counts up from 0 once when motion is allowed; the final number otherwise */
function CountUp({ to }: { to: number }) {
  const reduced = useReducedMotionPref();
  const [n, setN] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) { setN(to); return; }
    const c = animate(0, to, { duration: 1.2, ease: [0.16, 1, 0.3, 1], onUpdate: v => setN(Math.round(v)) });
    return () => c.stop();
  }, [to, reduced]);
  return <span className="tabular-nums" aria-label={String(to)}>{n}</span>;
}

const SCENE_TR = { idle: "boşta", thinking: "bağlanıyor", executing: "araç çalışıyor", error: "hata", offline: "çevrimdışı" } as const;
const SCENE_TONE = { idle: "text-bone-2", thinking: "text-think", executing: "text-signal-ink", error: "text-alarm", offline: "text-alarm" } as const;

function SceneCaption() {
  const scene = useStore(s => sceneState(s));
  const tool = useStore(s => s.calls.find(c => c.status === "running")?.tool);
  return (
    // not a live region: the inspector already announces each call; this caption is the scene's visual legend
    <p className="font-mono text-[11px] tracking-wide text-bone-3">
      durum: <span className={cn("transition-colors", SCENE_TONE[scene])}>{SCENE_TR[scene]}{scene === "executing" && tool ? `: ${tool}` : ""}</span>
    </p>
  );
}

export default function Hero() {
  const status = useStore(s => s.status);
  const { record, loading } = useToolQuery("list_styles");
  const styleCount = useMemo(() => parseStyles(record?.result).length, [record]);
  const countPending = status !== "offline" && loading && !styleCount;

  return (
    <section aria-labelledby="hero-title" className="relative pt-[var(--statusbar-h)]">
      <div className="mx-auto grid max-w-[1600px] items-center gap-10 px-[var(--gutter)] pt-12 pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-12 md:pt-20 lg:pt-24">
        <motion.div variants={listVariants} initial="initial" animate="animate" className="flex flex-col items-start gap-7">
          <motion.h1 variants={itemVariants} id="hero-title"
            className="text-[clamp(2.75rem,6.4vw,5.5rem)] leading-[0.98] font-extrabold tracking-[-0.04em] text-balance text-bone">
            {styleCount > 0 ? (
              <><CountUp to={styleCount} /> film stili.</>
            ) : countPending ? (
              <><Skeleton className="inline-block h-[0.75em] w-[1.5em] align-baseline" /><span className="sr-only">Yükleniyor</span> film stili.</>
            ) : (
              <>Film stilleri.</>
            )}
            <br />
            {/* a marker stroke, not a colour change: the line stays full-contrast text */}
            <span className="bg-[linear-gradient(transparent_64%,rgb(255_90_31/0.32)_64%,rgb(255_90_31/0.32)_92%,transparent_92%)] box-decoration-clone">Tek yönlendirici.</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="max-w-[44ch] text-lg leading-relaxed text-pretty text-bone-2">
            Claude'unuza stilin kurallarını, üretim rehberlerini ve ses kütüphanesini verir. Filmi kendi makinenizde Claude yapar.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button variant="primary" size="lg" magnetic icon={<ArrowRight className="size-4" aria-hidden />} className="flex-row-reverse"
              onClick={() => ui.setView("connect")}>
              Claude'a bağla
            </Button>
            <button type="button" onClick={scrollToWorkspace}
              className="inline-flex h-12 items-center gap-2 rounded-xl px-1 text-[15px] font-medium text-bone-2 underline-offset-4 transition-colors hover:text-bone hover:underline">
              Araçları dene <ArrowDown className="size-4" aria-hidden />
            </button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="stage relative isolate h-[320px] overflow-hidden rounded-[28px] bg-ink-0 shadow-[0_30px_60px_-30px_rgb(56_42_28/0.55)] ring-1 ring-black/5 sm:h-[400px] md:h-[min(520px,62svh)]"
        >
          <div aria-hidden className="absolute inset-0">
            <Suspense fallback={<div className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_50%,rgb(255_91_31/0.18),transparent_70%)]" />}>
              <RouterScene className="absolute inset-0" />
            </Suspense>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink-0/90 to-transparent px-5 pt-10 pb-4">
            <SceneCaption />
            <span className="font-mono text-[11px] text-bone-3">canlı MCP sahnesi</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
