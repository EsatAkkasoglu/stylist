// Sound view: search_sfx. The search field leads, filters sit in one calm panel, the result list is the focus.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, AudioLines, ChevronDown, RotateCcw, Search, SlidersHorizontal, WifiOff } from "lucide-react";
import { connect, ui, useStore } from "../../state/store";
import { useReducedMotionPref, useToolRunner } from "../../state/hooks";
import type { ToolArgs } from "../../mcp/types";
import { fmtMs, parseSfx, resultText } from "../../mcp/parse";
import { cn } from "../../lib/cn";
import { hue } from "../../data/tools";
import { itemVariants, listVariants } from "../../lib/motion";
import { Button, EmptyState, SectionHeading, Segmented, Select, Skeleton, TextInput, ToolName } from "../../ui";
import { BRIGHTNESS_LABEL, ONSET_LABEL, ROLE_LABEL, ROLES, type Brightness, type Onset, type Role } from "./audio";
import { SoundRow } from "./SoundRow";

interface Filters {
  query: string;
  role: Role | "";
  brightness: Brightness | "";
  onset: Onset | "";
  min: string;
  max: string;
  limit: number;
}
const INITIAL: Filters = { query: "", role: "", brightness: "", onset: "", min: "", max: "", limit: 12 };
const LIMITS = [6, 12, 18, 24, 30];

const num = (s: string) => (s.trim() === "" ? undefined : Number(s));

/** filters -> search_sfx arguments; empty filters are left out so the first run is exactly { limit: 12 } */
function toArgs(f: Filters, exclude: string[]): ToolArgs {
  const a: ToolArgs = {};
  if (f.role) a.role = f.role;
  const q = f.query.trim();
  if (q) a.query = q;
  if (f.brightness) a.brightness = f.brightness;
  if (f.onset) a.onset = f.onset;
  const min = num(f.min), max = num(f.max);
  if (min !== undefined && Number.isFinite(min) && min >= 0) a.min_ms = min;
  if (max !== undefined && Number.isFinite(max) && max > 0) a.max_ms = max;
  if (exclude.length) a.exclude_ids = exclude;
  a.limit = f.limit;
  return a;
}

function SkeletonRows() {
  return (
    <ul className="flex flex-col gap-4" aria-hidden>
      {[0, 1, 2, 3].map(i => (
        <li key={i} className="surface grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 p-4 sm:p-5">
          <Skeleton className="size-11 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-10 w-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}

const CAPTION = "text-[13px] font-medium text-bone-2";

export default function Sound() {
  const status = useStore(s => s.status);
  const mode = useStore(s => s.mode);
  const connError = useStore(s => s.connError);
  const reduced = useReducedMotionPref();
  const { record, running, run } = useToolRunner("search_sfx");
  const [f, setF] = useState<Filters>(INITIAL);
  const [excluded, setExcluded] = useState<string[]>([]);
  const set = useCallback((p: Partial<Filters>) => setF(x => ({ ...x, ...p })), []);

  const minN = num(f.min), maxN = num(f.max);
  const rangeInvalid = minN !== undefined && maxN !== undefined && minN > maxN;
  const args = useMemo(() => toArgs(f, excluded), [f, excluded]);
  const argsKey = JSON.stringify(args);
  const online = status === "online";

  // first run immediately, later filter changes debounced 300 ms; reconnecting (mode change) runs again
  const hasRun = useRef(false);
  useEffect(() => {
    if (!online || rangeInvalid) return;
    const t = setTimeout(() => { hasRun.current = true; void run(JSON.parse(argsKey) as ToolArgs); }, hasRun.current ? 300 : 0);
    return () => clearTimeout(t);
  }, [argsKey, online, mode, rangeInvalid, run]);

  // one sound at a time
  const current = useRef<HTMLAudioElement | null>(null);
  const onStart = useCallback((el: HTMLAudioElement) => {
    if (current.current && current.current !== el) current.current.pause();
    current.current = el;
  }, []);
  useEffect(() => () => current.current?.pause(), []);

  const onExclude = useCallback((id: string) => setExcluded(x => (x.includes(id) ? x : [...x, id])), []);

  const hits = useMemo(() => (record?.status === "ok" ? parseSfx(record.result) : []), [record]);
  const acoustic = !!(f.onset || f.brightness || f.min || f.max);
  const loosenLabel = acoustic ? "atak, parlaklık ve süre" : f.role || f.query ? "rol ve arama sözcükleri" : excluded.length ? "hariç tutulanlar" : "";
  const loosen = () => {
    if (acoustic) set({ onset: "", brightness: "", min: "", max: "" });
    else if (f.role || f.query) set({ role: "", query: "" });
    else setExcluded([]);
  };
  const activeCount = [f.query.trim(), f.role, f.brightness, f.onset, f.min, f.max].filter(Boolean).length + (f.limit !== INITIAL.limit ? 1 : 0);
  const reset = () => { setF(INITIAL); setExcluded([]); };

  const showSkeleton = (running && record?.status !== "ok") || (!record && status === "connecting") || (!record && online && !rangeInvalid);
  const toolError = record?.status === "error" && record.result?.isError ? resultText(record.result) : null;
  const transportError = record?.status === "error" && !record.result ? record.error ?? "Bilinmeyen hata" : null;

  let body: React.ReactNode;
  if (status === "offline" && !hits.length) {
    body = (
      <EmptyState icon={<WifiOff className="size-5" />} title="Router'a ulaşılamıyor"
        action={<div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" variant="primary" icon={<RotateCcw className="size-3.5" />} onClick={() => void connect("live")}>Yeniden bağlan</Button>
          <Button size="sm" variant="secondary" onClick={() => void connect("mock")}>Kayıtlı yanıtlarla dene</Button>
        </div>}>
        {connError ?? "Bağlantı kurulamadı."} Kayıtlı yanıtlar gerçek router'dan alınmış örneklerdir.
      </EmptyState>
    );
  } else if (rangeInvalid) {
    body = (
      <EmptyState icon={<SlidersHorizontal className="size-5" />} title="Süre aralığı ters"
        action={<Button size="sm" variant="secondary" onClick={() => set({ min: "", max: "" })}>Süreyi temizle</Button>}>
        En kısa süre ({f.min} ms) en uzun süreden ({f.max} ms) büyük. Arama, aralık düzelince kendiliğinden çalışır.
      </EmptyState>
    );
  } else if (showSkeleton) {
    body = <SkeletonRows />;
  } else if (transportError) {
    body = (
      <EmptyState icon={<AlertTriangle className="size-5 text-alarm" />} title="Arama router'a ulaşmadı"
        action={<Button size="sm" variant="primary" icon={<RotateCcw className="size-3.5" />} onClick={() => void run(args)}>Yeniden dene</Button>}>
        <code className="font-mono text-xs break-words text-bone">{transportError}</code>
      </EmptyState>
    );
  } else if (toolError || (record?.status === "ok" && !hits.length)) {
    body = (
      <EmptyState icon={<AudioLines className="size-5" />} title="Bu filtrelerle ses yok"
        action={loosenLabel ? <Button size="sm" variant="primary" onClick={loosen}>Filtreleri gevşet</Button> : undefined}>
        {toolError && <span className="mb-2 block rounded-lg bg-ink-2 px-3 py-2 text-left font-mono text-xs leading-relaxed text-bone-2">
          <span className="label mb-1 block">Sunucunun ipucu</span>{toolError}
        </span>}
        {loosenLabel ? <>Gevşetmek {loosenLabel} filtresini kaldırır.</> : "Kütüphanede bu kayıt yok."}
      </EmptyState>
    );
  } else {
    body = (
      <motion.ul key={record?.id} variants={reduced ? undefined : listVariants} initial="initial" animate="animate"
        className={cn("flex flex-col gap-4 transition-opacity duration-200", running && "opacity-55")} aria-busy={running}>
        {hits.map(h => (
          <motion.li key={h.id} variants={reduced ? undefined : itemVariants}>
            <SoundRow hit={h} reduced={reduced} onStart={onStart} onExclude={onExclude} />
          </motion.li>
        ))}
      </motion.ul>
    );
  }

  const tint = `color-mix(in oklab, ${hue("sound")} 12%, transparent)`;

  return (
    <div className="min-w-0">
      <SectionHeading title="Ses kütüphanesi">
        Bir sözcük yazın, gerekirse süzün, sonra dinleyin. Sesler etiketle değil ölçümle bulunur.
      </SectionHeading>

      <section aria-label="Arama filtreleri" className="surface flex flex-col gap-6 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <label htmlFor="sfx-query" className="sr-only">Arama sözcükleri</label>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" style={{ color: hue("sound") }} />
            <TextInput id="sfx-query" type="search" value={f.query} onChange={e => set({ query: e.target.value })}
              placeholder="Ses ara: paper, metal, bell…" autoComplete="off" spellCheck={false} className="h-12 pl-12 text-base"
              aria-describedby="sfx-query-hint" />
          </div>
          <p id="sfx-query-hint" className="text-[13px] text-bone-3">Başlık, etiket ve açıklamada aranır; kütüphane İngilizce etiketlidir.</p>
        </div>

        <div role="group" aria-labelledby="sfx-role-label" className="flex flex-col gap-2.5">
          <span id="sfx-role-label" className={CAPTION}>Rol</span>
          <div className="flex flex-wrap gap-2.5">
            {[{ value: "" as const, label: "Tümü" }, ...ROLES.map(r => ({ value: r, label: ROLE_LABEL[r] }))].map(o => {
              const on = f.role === o.value;
              return (
                <button key={o.value || "all"} type="button" aria-pressed={on} title={o.value || "rol filtresi yok"}
                  onClick={() => set({ role: on && o.value ? "" : o.value })}
                  style={on ? { background: tint, borderColor: hue("sound") } : undefined}
                  className={cn("h-9 rounded-full border px-4 text-[13px] transition-colors",
                    on ? "font-semibold text-bone" : "border-transparent bg-ink-2 font-medium text-bone-2 hover:bg-ink-3 hover:text-bone")}>
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
          <div className="flex min-w-0 flex-col gap-2.5">
            <span className={CAPTION} aria-hidden>Parlaklık</span>
            <div className="no-scrollbar overflow-x-auto">
              <Segmented id="sfx-bright" label="Parlaklık" size="sm" value={f.brightness} onChange={v => set({ brightness: v })}
                options={[{ value: "", label: "Hepsi" }, ...(Object.keys(BRIGHTNESS_LABEL) as Brightness[]).map(b => ({ value: b, label: BRIGHTNESS_LABEL[b] }))]} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2.5">
            <span className={CAPTION} aria-hidden>Atak</span>
            <div className="no-scrollbar overflow-x-auto">
              <Segmented id="sfx-onset" label="Atak" size="sm" value={f.onset} onChange={v => set({ onset: v })}
                options={[{ value: "", label: "Hepsi" }, ...(Object.keys(ONSET_LABEL) as Onset[]).map(o => ({ value: o, label: ONSET_LABEL[o] }))]} />
            </div>
          </div>
          <fieldset className="flex min-w-0 flex-col gap-2.5">
            <legend className={cn(CAPTION, "mb-2.5")}>Süre (ms)</legend>
            <div className="flex items-center gap-2">
              <label htmlFor="sfx-min" className="sr-only">En kısa süre, milisaniye</label>
              <TextInput id="sfx-min" type="number" inputMode="numeric" min={0} step={50} placeholder="min" value={f.min}
                onChange={e => set({ min: e.target.value })} aria-invalid={rangeInvalid} className="h-8 w-24 font-mono text-[13px]" />
              <span aria-hidden className="text-bone-3">–</span>
              <label htmlFor="sfx-max" className="sr-only">En uzun süre, milisaniye</label>
              <TextInput id="sfx-max" type="number" inputMode="numeric" min={1} step={50} placeholder="maks" value={f.max}
                onChange={e => set({ max: e.target.value })} aria-invalid={rangeInvalid} className={cn("h-8 w-24 font-mono text-[13px]", rangeInvalid && "border-alarm")} />
            </div>
          </fieldset>
        </div>

        <details className="group -mb-1 text-[13px] text-bone-2">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md font-medium text-bone-2 hover:text-bone [&::-webkit-details-marker]:hidden">
            <ChevronDown aria-hidden className="size-3.5 transition-transform group-open:rotate-180" />
            Bu ölçümler ne demek?
          </summary>
          <ul className="mt-3 flex max-w-[65ch] flex-col gap-1.5 text-sm leading-relaxed">
            <li><strong className="font-semibold text-bone">Parlaklık</strong> sesin spektral merkezidir; yükseldikçe ses parlaklaşır.</li>
            <li><strong className="font-semibold text-bone">Atak</strong> sesin ne kadar hızlı açıldığıdır: <span className="font-mono text-[13px]">keskin &lt; 20 ms &lt; yumuşak &lt; 150 ms &lt; kabaran</span>.</li>
            <li>Her dosya kütüphaneye girerken ölçülür, arama bu sayıları süzer.</li>
            <li>Router whoosh ve swoosh sesi asla vermez: hazır geçiş sesleri filmi yapay zekâ işi gibi duyurur.</li>
          </ul>
        </details>
      </section>

      {/* one short announcement per search; the visible status row is not a live region */}
      <p className="sr-only" aria-live="polite">{running ? "Aranıyor" : record?.status === "ok" ? `${hits.length} ses bulundu` : record ? "Sonuç yok" : ""}</p>
      <div className="mt-10 mb-4 flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-baseline gap-3">
          {running ? <span className="text-[15px] text-think">Aranıyor…</span>
            : record?.status === "ok" ? <span className="text-[15px] text-bone-2"><span className="text-lg font-bold tabular-nums text-bone">{hits.length}</span> ses</span>
              : record ? <span className="text-[15px] text-bone-3">Sonuç yok</span> : null}
          {record?.ms !== undefined && !running && <span className="font-mono text-xs text-bone-3">{fmtMs(record.ms)}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AnimatePresence initial={false}>
            {excluded.length > 0 && (
              <motion.span key="ex" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-ink-2 pr-1 pl-3 text-[13px] text-bone-2">
                <span><span className="font-mono text-bone">{excluded.length}</span> ses hariç</span>
                <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => setExcluded([])}>Sıfırla</Button>
              </motion.span>
            )}
          </AnimatePresence>
          {activeCount > 0 && <Button size="sm" variant="ghost" icon={<RotateCcw className="size-3.5" />} onClick={reset}>Filtreleri temizle</Button>}
          <div className="flex items-center gap-2">
            <label htmlFor="sfx-limit" className="text-[13px] text-bone-3">Sonuç sayısı</label>
            <Select id="sfx-limit" value={f.limit} onChange={e => set({ limit: Number(e.target.value) })} className="h-8 w-[4.5rem] font-mono text-[13px]">
              {LIMITS.map(n => <option key={n} value={n}>{n}</option>)}
            </Select>
          </div>
          {record && (
            <button type="button" onClick={() => ui.selectCall(record.id)} title={`Bu çağrıyı müfettişte aç: ${JSON.stringify(record.args)}`}
              className="inline-flex h-8 items-center rounded-md px-2 hover:bg-ink-2">
              <ToolName name="search_sfx" className="text-xs text-bone-2" />
            </button>
          )}
        </div>
      </div>

      {body}
    </div>
  );
}
