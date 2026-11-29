// Araç çağrıları (inspector): live log of every MCP tool call (state.calls, newest first). A drawer at every width
// (bottom sheet on phones, side drawer from md), opened by state.inspectorOpen, with a floating pill that shows the
// running / last call while it is closed.
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { Check, ChevronDown, Loader2, Play, ScanLine, Trash2, X } from "lucide-react";
import { callTool, ui, useStore } from "../../state/store";
import { fmtMs } from "../../mcp/parse";
import type { CallRecord, CallStatus } from "../../mcp/types";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { Button, EmptyState, IconButton, Segmented, StatusDot, ToolName } from "../../ui";
import { CallDetail } from "./CallDetail";
import { useMedia, useModalFocus } from "./dialog";

type Filter = "all" | "errors";

function relTime(now: number, t: number): string {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 5) return "az önce";
  if (s < 60) return `${s} sn önce`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} dk önce` : `${Math.floor(m / 60)} sa önce`;
}

const argSummary = (args: Record<string, unknown>) =>
  Object.entries(args).map(([k, v]) => `${k}=${typeof v === "string" ? v : JSON.stringify(v)}`).join("  ").slice(0, 120);

function useNow(every = 10_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), every); return () => clearInterval(t); }, [every]);
  return now;
}

function StatusGlyph({ status }: { status: CallStatus }) {
  if (status === "running") return <Loader2 className="size-4 animate-spin text-think" aria-label="çalışıyor" />;
  if (status === "ok")
    return <span className="flex size-4 items-center justify-center rounded-full bg-live/15 text-live" aria-label="başarılı"><Check className="size-3" strokeWidth={3} /></span>;
  return <span className="flex size-4 items-center justify-center rounded-full bg-alarm/15 text-alarm" aria-label="hata"><X className="size-3" strokeWidth={3} /></span>;
}

/** indeterminate progress in the think colour; transform only */
function RunningBar() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-think/10" aria-hidden>
      <motion.span
        className="absolute inset-y-0 left-0 w-2/5 bg-think"
        initial={{ x: "-100%" }}
        animate={{ x: "250%" }}
        transition={{ duration: 1.1, ease: "linear", repeat: Infinity }}
      />
    </div>
  );
}

const CallRow = memo(function CallRow({ rec, open, now }: { rec: CallRecord; open: boolean; now: number }) {
  const id = `call-${rec.id}`;
  const summary = argSummary(rec.args);
  return (
    <motion.li
      layout="position"
      id={id}
      data-call={rec.id}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={spring.soft}
      className={cn("relative overflow-hidden rounded-xl border transition-colors", open ? "border-line bg-ink-2/70" : "border-transparent hover:bg-ink-2/60")}
    >
      <button
        aria-expanded={open}
        aria-controls={`${id}-detail`}
        onClick={() => ui.selectCall(open ? null : rec.id)}
        className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left"
      >
        <span className="mt-0.5 shrink-0"><StatusGlyph status={rec.status} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <ToolName name={rec.tool} className="truncate" />
            <span className={cn("shrink-0 font-mono text-xs tabular-nums", rec.status === "error" ? "text-alarm" : rec.status === "running" ? "text-think" : "text-bone-2")}>
              {rec.status === "running" ? "çalışıyor" : fmtMs(rec.ms)}
            </span>
          </span>
          <span className="mt-1.5 flex min-w-0 items-center gap-1.5 text-xs text-bone-3">
            {/* plain text, not a Badge: text-live on its 10% tint is under 4.5:1 inside the open row */}
            <span className="shrink-0 font-medium text-bone-2">{rec.mode === "live" ? "canlı" : "mock"}</span>
            <span aria-hidden>·</span>
            <time dateTime={new Date(rec.startedAt).toISOString()} title={new Date(rec.startedAt).toLocaleTimeString("tr-TR")} className="shrink-0">
              {relTime(now, rec.startedAt)}
            </time>
            {summary && <span className="truncate font-mono text-[11px]" title={summary}>· {summary}</span>}
          </span>
        </span>
        <ChevronDown className={cn("mt-0.5 size-4 shrink-0 text-bone-3 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      {rec.status === "running" && <RunningBar />}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`${id}-detail`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring.soft}>
            <CallDetail rec={rec} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
});

function InspectorPanel({ headingId, onClose }: { headingId: string; onClose?: () => void }) {
  const calls = useStore(s => s.calls);
  const selected = useStore(s => s.selectedCall);
  const [filter, setFilter] = useState<Filter>("all");
  const now = useNow();
  const scroller = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    const c = { ok: 0, error: 0, running: 0 };
    for (const r of calls) c[r.status]++;
    return c;
  }, [calls]);
  const shown = useMemo(() => (filter === "errors" ? calls.filter(c => c.status === "error") : calls), [calls, filter]);

  // a selected call shows even under the error filter, and scrolls into the panel's view (not the page's)
  useEffect(() => {
    if (selected === null) return;
    const rec = calls.find(c => c.id === selected);
    if (filter === "errors" && rec && rec.status !== "error") setFilter("all");
    const raf = requestAnimationFrame(() => {
      const box = scroller.current;
      const el = box?.querySelector<HTMLElement>(`[data-call="${selected}"]`);
      if (!box || !el) return;
      const top = el.offsetTop - 8;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 80) box.scrollTo({ top, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(raf);
    // only on a new selection; status changes of the same call must not yank the scroll position
  }, [selected]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="border-b border-line px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id={headingId} className="text-xl font-bold tracking-[-0.02em] text-bone">Araç çağrıları</h2>
            <p className="mt-0.5 text-[13px] text-bone-3">En yeni üstte</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <IconButton label="Kayıtları temizle" onClick={ui.clearCalls} disabled={!calls.length}><Trash2 className="size-4" /></IconButton>
            {onClose && <IconButton label="Araç çağrılarını kapat" onClick={onClose} data-autofocus><X className="size-4" /></IconButton>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <ul className="flex items-center gap-3 text-[13px] text-bone-2" aria-label="Çağrı sayıları">
            <li className="flex items-center gap-1.5"><StatusDot tone="live" /><span className="font-semibold tabular-nums text-bone">{counts.ok}</span> başarılı</li>
            <li className="flex items-center gap-1.5"><StatusDot tone="alarm" /><span className="font-semibold tabular-nums text-bone">{counts.error}</span> hata</li>
            <li className="flex items-center gap-1.5"><StatusDot tone="think" pulse={counts.running > 0} /><span className="font-semibold tabular-nums text-bone">{counts.running}</span> çalışıyor</li>
          </ul>
          <Segmented<Filter>
            id={`${headingId}-filter`}
            size="sm"
            label="Çağrı filtresi"
            value={filter}
            onChange={setFilter}
            options={[{ value: "all", label: "Tümü" }, { value: "errors", label: `Hatalar${counts.error ? ` · ${counts.error}` : ""}` }]}
          />
        </div>
      </header>

      <motion.div ref={scroller} layoutScroll className="scroll-thin relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
        {!calls.length ? (
          <EmptyState
            icon={<ScanLine className="size-5" />}
            title="Henüz araç çağrısı yok"
            action={<Button size="sm" variant="primary" icon={<Play className="size-3.5" />} onClick={() => void callTool("list_styles", {}, { select: true })}>list_styles çalıştır</Button>}
          >
            Stüdyoda çalışan her araç çağrısı burada görünür: gönderilen parametreler, süre ve sunucunun ham yanıtı. Claude da aynı JSON-RPC isteğini bu uç noktaya gönderir.
          </EmptyState>
        ) : !shown.length ? (
          <EmptyState icon={<Check className="size-5 text-live" />} title="Hata yok" action={<Button size="sm" onClick={() => setFilter("all")}>Tümünü göster</Button>}>
            Son {calls.length} çağrının hiçbiri hata vermedi.
          </EmptyState>
        ) : (
          <ol aria-label="Araç çağrıları" className="flex flex-col gap-1">
            <AnimatePresence initial={false}>
              {shown.map(r => <CallRow key={r.id} rec={r} open={r.id === selected} now={now} />)}
            </AnimatePresence>
          </ol>
        )}
      </motion.div>
    </div>
  );
}

function Sheet({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const drawer = useMedia("(min-width: 48rem)");
  const drag = useDragControls();
  const close = () => ui.openInspector(false);
  useModalFocus(ref, open, close);
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = prev; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div key="inspector-backdrop" className="fixed inset-0 z-[62] bg-bone/25" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
      )}
      {open && (
        <motion.div
          key="inspector-sheet"
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspector-title-sheet"
          tabIndex={-1}
          className={cn(
            "fixed z-[63] flex flex-col border border-line-strong bg-ink-1 overflow-hidden shadow-[0_-24px_60px_-20px_rgb(56_42_28/0.35)] focus:outline-none",
            drawer ? "inset-y-0 right-0 w-[min(440px,92vw)] border-y-0 border-r-0" : "inset-x-0 bottom-0 h-[86dvh] rounded-t-2xl border-b-0",
          )}
          initial={drawer ? { x: "100%" } : { y: "100%" }}
          animate={{ x: 0, y: 0 }}
          exit={drawer ? { x: "100%" } : { y: "100%" }}
          transition={spring.soft}
          drag={drawer ? false : "y"}
          dragControls={drag}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => { if (i.offset.y > 120 || i.velocity.y > 600) close(); }}
        >
          {!drawer && (
            <div onPointerDown={e => drag.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-bone-3/60" />
            </div>
          )}
          <InspectorPanel headingId="inspector-title-sheet" onClose={close} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const FIELD = 'input:not([type="checkbox"],[type="radio"],[type="button"],[type="submit"]),textarea,select,[contenteditable="true"]';
const isField = (t: EventTarget | null) => t instanceof Element && t.matches(FIELD);

/** true while a text field / select has focus: the pill gets out of the way of the control being edited */
function useFieldFocus() {
  const [on, setOn] = useState(() => isField(document.activeElement));
  useEffect(() => {
    const inn = (e: FocusEvent) => setOn(isField(e.target));
    const out = (e: FocusEvent) => setOn(isField(e.relatedTarget));
    document.addEventListener("focusin", inn);
    document.addEventListener("focusout", out);
    return () => { document.removeEventListener("focusin", inn); document.removeEventListener("focusout", out); };
  }, []);
  return on;
}

function Pill({ last }: { last: CallRecord | undefined }) {
  const typing = useFieldFocus();
  return (
    <AnimatePresence>
      {last && !typing && (
        <motion.button
          key="inspector-pill"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={spring.snappy}
          onClick={() => ui.openInspector(true)}
          style={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
          className="glass fixed right-4 z-[55] flex h-10 w-10 max-w-[calc(100vw-32px)] items-center justify-center gap-2 rounded-full text-xs text-bone-2 shadow-[0_12px_32px_-12px_rgb(56_42_28/0.4)] md:w-auto md:justify-start md:pr-4 md:pl-3"
        >
          {last.status === "running" ? (
            <><Loader2 className="size-4 shrink-0 animate-spin text-think" aria-hidden /><span className="hidden shrink-0 md:inline">araç çalışıyor:</span></>
          ) : (
            <StatusDot tone={last.status === "ok" ? "live" : "alarm"} className="shrink-0" />
          )}
          <ToolName name={last.tool} className="hidden truncate text-xs md:inline" />
          {last.status !== "running" && <span className={cn("hidden shrink-0 font-mono tabular-nums md:inline", last.status === "error" ? "text-alarm" : "text-bone-3")}>{last.status === "error" ? "hata" : fmtMs(last.ms)}</span>}
          {/* name = the visible text first (WCAG 2.5.3), then what the button does */}
          <span className="sr-only">{`${last.tool} ${last.status === "running" ? "çalışıyor" : last.status === "ok" ? "başarılı" : "hata"}, araç çağrılarını aç`}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** a drawer at every width: the call log is on demand (status bar button, pill, palette), not a permanent column */
export default function Inspector() {
  const open = useStore(s => s.inspectorOpen);
  const last = useStore(s => s.calls[0]);
  const announce = last && last.status !== "running" ? `${last.tool} ${last.status === "ok" ? "tamamlandı" : "hata verdi"}, ${fmtMs(last.ms)}` : "";
  return (
    <>
      <Sheet open={open} />
      {/* stays mounted under the backdrop so focus can return to it when the sheet closes */}
      <Pill last={last} />
      <div className="sr-only" aria-live="polite">{announce}</div>
    </>
  );
}
