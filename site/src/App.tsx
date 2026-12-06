// Composition only: status bar, hero (3D router, overview only), workspace (rail · view), inspector drawer, command palette, footer.
// Each feature reads the store itself; see src/features/*.
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { motion, MotionConfig } from "motion/react";
import { getState, ui, useStore, viewFromHash, type ViewId } from "./state/store";
import { viewVariants, spring } from "./lib/motion";
import { useReducedMotionPref } from "./state/hooks";
import StatusBar from "./features/shell/StatusBar";
import Hero from "./features/shell/Hero";
import Rail from "./features/shell/Rail";
import Footer from "./features/shell/Footer";
import ConnectionBanner from "./features/shell/ConnectionBanner";
import Inspector from "./features/inspector/Inspector";
import CommandPalette from "./features/palette/CommandPalette";
import { Skeleton } from "./ui";

const VIEW_COMPONENTS: Record<ViewId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  overview: lazy(() => import("./features/overview/Overview")),
  styles: lazy(() => import("./features/styles/Styles")),
  plan: lazy(() => import("./features/plan/Plan")),
  sound: lazy(() => import("./features/sound/Sound")),
  guides: lazy(() => import("./features/guides/Guides")),
  kit: lazy(() => import("./features/kit/Kit")),
  connect: lazy(() => import("./features/connect/Connect")),
};

/** #styles <-> state.view, so views are linkable and Back/Forward work. "#styles/<slug>" hashes carry a parameter
 * for the view (read by the view itself with hashParam); only the part before "/" picks the view. The store's
 * initial view already comes from the hash, so the first commit never rewrites a deep link. */
function useHashSync() {
  const view = useStore(s => s.view);
  useEffect(() => {
    const read = () => { const v = viewFromHash(window.location.hash); if (v !== getState().view) ui.setView(v); };
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    return () => { window.removeEventListener("hashchange", read); window.removeEventListener("popstate", read); };
  }, []);
  useEffect(() => {
    if (viewFromHash(window.location.hash) === view) return;   // already there, incl. "#view/param" and the hashless overview
    history.pushState(null, "", view === "overview" ? window.location.pathname + window.location.search : `#${view}`);
  }, [view]);
}

/** after a view change commits, bring the workspace top into view if it is off screen. It runs after commit on
 * purpose: leaving the overview unmounts the hero above the workspace, so a scroll computed before the change lands
 * far below the new view's heading. The first render (deep links, reloads) is left alone. */
function useRevealWorkspace() {
  const view = useStore(s => s.view);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const ws = document.getElementById("workspace");
    if (!ws) return;
    const top = ws.getBoundingClientRect().top;
    if (top < -8 || top > window.innerHeight * 0.6) ws.scrollIntoView({ block: "start" });
  }, [view]);
}

function ViewFallback() {
  return (
    <div role="status" className="min-h-[100svh] space-y-4 p-1" aria-busy="true" aria-label="Yükleniyor">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
    </div>
  );
}

export default function App() {
  const view = useStore(s => s.view);
  const reduced = useReducedMotionPref();
  useHashSync();
  useRevealWorkspace();
  const firstView = useRef(true);   // a deep link or reload shows its view without the entrance
  useEffect(() => { firstView.current = false; }, []);
  const View = VIEW_COMPONENTS[view];
  return (
    <MotionConfig reducedMotion="user" transition={spring.soft}>
      <div className="min-h-dvh">
        <a href="#workspace" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-signal focus:px-3 focus:py-2 focus:text-bone">
          Çalışma alanına geç
        </a>
        <StatusBar />
        <ConnectionBanner />
        <main>
          {/* the opening belongs to the overview; every other view starts at its own heading */}
          {view === "overview" ? <Hero /> : <div aria-hidden className="h-[var(--statusbar-h)]" />}
          <section id="workspace" aria-label="Çalışma alanı" className="relative mx-auto grid max-w-[1600px] gap-6 px-[var(--gutter)] pt-8 pb-28 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12 xl:gap-16 lg:pt-12">
            <Rail />
            <div className="min-w-0" style={{ perspective: 1400 }}>
              {/* enter only: the next view mounts at once instead of waiting for the old one's exit animation (which runs
                  on animation frames: a stalled frame loop used to hold navigation, and the wait cost ~0.3 s each time) */}
              <motion.div
                key={view}
                variants={reduced ? undefined : viewVariants}
                initial={firstView.current ? false : "initial"}
                animate="animate"
                transition={spring.soft}
                className="origin-top"
              >
                <Suspense fallback={<ViewFallback />}>
                  <View />
                </Suspense>
              </motion.div>
            </div>
          </section>
          <Inspector />
        </main>
        <Footer />
        <CommandPalette />
      </div>
    </MotionConfig>
  );
}
