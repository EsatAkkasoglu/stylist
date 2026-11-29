// The hero's 3D macro scene: the router as a spatial object (DESIGN.md "3D sahne"). This shell gathers the data
// (tools, list_styles palettes, scene state), decides how to draw (WebGL, still frame, paused) and falls back to a
// static SVG of the same composition when WebGL is missing or fails. The three.js chunk loads lazily.
import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { sceneState, useStore } from "../../state/store";
import { useInView, useReducedMotionPref, useToolQuery } from "../../state/hooks";
import { parseStyles } from "../../mcp/parse";
import { paletteOf } from "../../data/palettes";
import palettes from "../../data/palettes.json";
import { TOOL_META, toolMeta } from "../../data/tools";
import { cn } from "../../lib/cn";
import { visibleTint } from "./geometry";
import Fallback from "./Fallback";

const GLScene = lazy(() => import("./GLScene"));

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn("[RouterScene] WebGL sahnesi çizilemedi, SVG'ye geçildi:", e); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function hasWebGL2(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

function useMedia(query: string): boolean {
  const [v, setV] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const q = window.matchMedia?.(query);
    if (!q) return;
    const on = () => setV(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, [query]);
  return v;
}

function useDocumentHidden(): boolean {
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return hidden;
}

const FALLBACK_SLUGS = Object.keys(palettes);
const FALLBACK_TOOLS = Object.keys(TOOL_META);
const byOrder = (a: string, b: string) => toolMeta(a).order - toolMeta(b).order;

export default function RouterScene({ className }: { className?: string }) {
  const state = useStore(s => sceneState(s));
  const tools = useStore(s => s.tools);
  const pulse = useStore(s => s.pulse);
  const { record } = useToolQuery("list_styles");
  const reduced = useReducedMotionPref();
  const desktop = useMedia("(min-width: 1024px)");
  const hidden = useDocumentHidden();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [webgl] = useState(() => typeof document !== "undefined" && hasWebGL2());
  const [lost, setLost] = useState(false);
  const [low] = useState(() =>
    typeof window !== "undefined" && ((navigator.hardwareConcurrency ?? 8) <= 4 || Math.min(window.innerWidth, window.innerHeight) < 600));

  const nodes = useMemo(() => (tools.length ? tools.map(t => t.name) : FALLBACK_TOOLS).slice().sort(byOrder), [tools]);
  // real catalogue once list_styles answers; until then (or on error) the palettes extracted at build time
  const tints = useMemo(() => {
    const styles = record && !record.error && !record.result?.isError ? parseStyles(record.result) : [];
    const raw = styles.length ? styles.map(s => paletteOf(s.slug, s.category_en).tint) : FALLBACK_SLUGS.map(s => paletteOf(s).tint);
    return raw.map(t => visibleTint(t));
  }, [record]);

  const activeTool = pulse?.tool ?? null;
  const fallback = <Fallback nodes={nodes} tints={tints} state={state} activeTool={activeTool} />;
  const frameloop = !inView || hidden ? "never" : reduced ? "demand" : "always";

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Stylist yönlendiricisi: merkezde router, çevresinde ${nodes.length} araç, dışta ${tints.length} stil noktası`}
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
    >
      <div className="absolute inset-0" aria-hidden="true">
        {webgl && !lost ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <GLScene
                nodes={nodes}
                tints={tints}
                state={state}
                pulse={pulse}
                reduced={reduced}
                labels={desktop && !reduced}
                low={low}
                frameloop={frameloop}
                onLost={() => setLost(true)}
              />
            </Suspense>
          </SceneBoundary>
        ) : fallback}
      </div>
    </div>
  );
}
