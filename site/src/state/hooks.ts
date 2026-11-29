// React hooks over the store: cached tool reads and an imperative runner with local status.
import { useCallback, useEffect, useRef, useState } from "react";
import type { CallRecord, ToolArgs } from "../mcp/types";
import { callTool, invalidateQuery, queryTool, useStore } from "./store";

export interface Query { record: CallRecord | null; loading: boolean; reload: () => void }

/** Shared, cached read of a tool. Re-runs when args or the connection change. Pass enabled=false to wait. */
export function useToolQuery(tool: string, args: ToolArgs = {}, enabled = true): Query {
  const online = useStore(s => s.status === "online");
  const mode = useStore(s => s.mode);
  const argsKey = JSON.stringify(args);
  const [record, setRecord] = useState<CallRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!enabled || !online) return;
    let live = true;
    setLoading(true);
    const p = queryTool(tool, JSON.parse(argsKey) as ToolArgs);
    p.then(r => { if (live) { setRecord(r); setLoading(false); } });
    return () => { live = false; };
  }, [tool, argsKey, enabled, online, mode, nonce]);
  // reload refreshes the shared cache, so every reader of the same call sees the new answer
  const reload = useCallback(() => { invalidateQuery(tool, JSON.parse(argsKey) as ToolArgs); setNonce(n => n + 1); }, [tool, argsKey]);
  return { record, loading: loading || (enabled && !online && !record), reload };
}

/** Imperative tool run with its own status; aborts the previous run of the same hook. */
export function useToolRunner(tool: string) {
  const [record, setRecord] = useState<CallRecord | null>(null);
  const [running, setRunning] = useState(false);
  const ac = useRef<AbortController | null>(null);
  useEffect(() => () => ac.current?.abort(), []);
  const run = useCallback(async (args: ToolArgs, opts: { select?: boolean } = {}) => {
    ac.current?.abort();
    const c = (ac.current = new AbortController());
    setRunning(true);
    const r = await callTool(tool, args, { signal: c.signal, select: opts.select });
    if (!c.signal.aborted) { setRecord(r); setRunning(false); }
    return r;
  }, [tool]);
  const cancel = useCallback(() => { ac.current?.abort(); setRunning(false); }, []);
  return { record, running, run, cancel };
}

/** prefers-reduced-motion, live */
const RM = "(prefers-reduced-motion: reduce)";
export function useReducedMotionPref(): boolean {
  const [v, setV] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(RM).matches);
  useEffect(() => {
    const q = window.matchMedia?.(RM);
    if (!q) return;
    const on = () => setV(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return v;
}

/** true when the element is (near) on screen; used to pause the 3D loop */
export function useInView<T extends Element>(rootMargin = "100px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, inView] as const;
}
