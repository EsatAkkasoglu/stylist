// plan_edit: an ordered beat editor (drag or buttons) and the shot-by-shot edit: summary, timeline, shot cards, rules.
import { memo, Suspense, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { motion, Reorder, useDragControls } from "motion/react";
import { ArrowDown, ArrowUp, ChevronRight, Clapperboard, GripVertical, Play, Plus, Square, Trash2 } from "lucide-react";
import { Badge, Button, CopyButton, EmptyState, Field, IconButton, Kbd, ModKey, Select, TextArea, TextInput, ToolName } from "../../ui";
import { useReducedMotionPref, useToolRunner } from "../../state/hooks";
import { fmtMs, parsePlan } from "../../mcp/parse";
import type { CallRecord, PlanShot } from "../../mcp/types";
import { cn } from "../../lib/cn";
import { buildPlanArgs, MAX_BEATS, moveItem, newBeat, planHeader, planSummary, planValid, ROLE_TR, ROLES, validatePlan, WPS, type Beat } from "./logic";
import { Markdown, MarkdownFallback, RunError, RunningShimmer } from "./parts";

type Runner = ReturnType<typeof useToolRunner>;

// fills and dots only (tokens.css hues are 3:1 icon colours, not text colours)
const ROLE_COLOR: Record<string, string> = {
  hook: "var(--color-signal)",
  step: "var(--color-hue-plan)",
  result: "var(--color-live)",
  bridge: "var(--color-hue-guides)",
  payoff: "var(--color-hue-styles)",
};
const roleColor = (r: string) => ROLE_COLOR[r] ?? "var(--color-bone-3)";
const pad = (n: number) => String(n).padStart(2, "0");
const sec = (n: number) => `${Math.round(n * 10) / 10} s`;

export default function EditPane({ beats, onBeats, wps, onWps, style, runner }: {
  beats: Beat[]; onBeats: (b: Beat[]) => void; wps: number; onWps: (n: number) => void; style: string; runner: Runner;
}) {
  const [tried, setTried] = useState(false);
  const [announce, setAnnounce] = useState("");
  const errors = validatePlan(style, beats, wps);
  const shown = tried ? errors : { beats: {} as typeof errors.beats };
  const missing = Object.keys(errors.beats).length;

  const update = (id: string, patch: Partial<Beat>) => onBeats(beats.map(b => (b.id === id ? { ...b, ...patch } : b)));
  const move = (i: number, to: number) => {
    const next = moveItem(beats, i, to);
    if (next === beats) return;
    onBeats(next);
    setAnnounce(`Adım ${i + 1}, ${to + 1}. sıraya taşındı.`);
    // the item's DOM node may be moved (focus drops to <body>) and an edge button turns disabled: keep focus on the item,
    // on the same-direction arrow if it still works, else the opposite one
    const id = beats[i]!.id;
    const dir = to < i ? (to === 0 ? "down" : "up") : (to === beats.length - 1 ? "up" : "down");
    requestAnimationFrame(() => document.getElementById(`${id}-${dir}`)?.focus());
  };
  const remove = (id: string) => {
    const i = beats.findIndex(b => b.id === id);
    const near = beats[i + 1] ?? beats[i - 1];
    onBeats(beats.filter(b => b.id !== id));
    setAnnounce("Adım silindi.");
    requestAnimationFrame(() => (near ? document.getElementById(`${near.id}-role`) : document.getElementById("plan-add"))?.focus());
  };
  const add = () => {
    const b = newBeat();
    onBeats([...beats, b]);
    setAnnounce(`${beats.length + 1}. adım eklendi.`);
    requestAnimationFrame(() => document.getElementById(`${b.id}-vo`)?.focus());
  };

  const submit = () => {
    // commit aria-invalid / aria-describedby before focusing, so the field is announced with its error
    flushSync(() => setTried(true));
    if (!planValid(errors)) {
      const first = beats.find(b => errors.beats[b.id]);
      if (first) document.getElementById(`${first.id}-${errors.beats[first.id]!.vo ? "vo" : "show"}`)?.focus();
      return;
    }
    if (runner.running) return;
    void runner.run(buildPlanArgs(style, beats, wps), { select: true });
  };

  return (
    <div className="space-y-10">
      <section
        className="surface p-5 sm:p-6"
        aria-label="Kurgu planı formu"
        onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }}
      >
        <header className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold tracking-[-0.01em] text-bone">İçerik adımları</h3>
            <p className="mt-1 max-w-[65ch] text-[15px] leading-relaxed text-bone-2">
              Her adım tek bir sade bilgi. Kamera, geçiş ve süreleri sunucu bu stile göre ekler.
            </p>
          </div>
          <span className="shrink-0 pt-1 font-mono text-xs text-bone-3" aria-live="polite">{beats.length} / {MAX_BEATS}</span>
        </header>
        <Reorder.Group axis="y" values={beats} onReorder={onBeats} className="flex flex-col gap-4">
          {beats.map((b, i) => (
            <BeatItem key={b.id} beat={b} index={i} count={beats.length} error={shown.beats[b.id]}
              onChange={p => update(b.id, p)} onMove={to => move(i, to)} onRemove={() => remove(b.id)} />
          ))}
        </Reorder.Group>
        <Button id="plan-add" type="button" variant="ghost" onClick={add} disabled={beats.length >= MAX_BEATS} icon={<Plus className="size-4" />}
          className="mt-4 w-full border border-dashed border-line-strong">
          {beats.length >= MAX_BEATS ? `En fazla ${MAX_BEATS} adım` : "Adım ekle"}
        </Button>

        <div className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <Field label="Konuşma hızı" htmlFor="plan-wps" className="max-w-md" hint={<span id="plan-wps-hint">Kelime / saniye. Çekim süreleri seslendirme satırından bu hızla hesaplanır.</span>}>
            <div className="flex items-center gap-3">
              <input id="plan-wps" type="range" min={WPS.min} max={WPS.max} step={0.1} value={wps}
                onChange={e => onWps(Number(e.target.value))} className="h-10 min-w-0 flex-1 accent-signal"
                aria-valuetext={`saniyede ${wps} kelime`} aria-describedby="plan-wps-hint" />
              <label htmlFor="plan-wps-n" className="sr-only">Konuşma hızı, sayı</label>
              <TextInput id="plan-wps-n" type="number" min={WPS.min} max={WPS.max} step={0.1} value={wps}
                onChange={e => onWps(Number(e.target.value))} className="w-20 text-center font-mono"
                aria-invalid={!!errors.wps} aria-describedby={errors.wps ? "plan-wps-hint plan-wps-err" : "plan-wps-hint"} />
            </div>
          </Field>
          <div className="flex items-center justify-end gap-2">
            {runner.running && <Button type="button" size="lg" variant="ghost" onClick={runner.cancel} icon={<Square className="size-3.5" />}>İptal</Button>}
            <Button type="button" variant="primary" size="lg" magnetic onClick={submit} disabled={runner.running} aria-busy={runner.running} icon={<Play className="size-4" />}>
              {runner.running ? "Plan çıkarılıyor…" : "Kurgu planı çıkar"}
            </Button>
          </div>
        </div>
        <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-bone-3">
          <span className="flex items-center gap-1.5">
            <ToolName name="plan_edit" className="mr-1.5 rounded-md bg-ink-2 px-1.5 py-0.5 text-[12px] text-bone-2" />
            <ModKey /><span>+</span><Kbd>Enter</Kbd><span className="ml-1">ile çalıştır</span>
          </span>
          {errors.wps && <span id="plan-wps-err" className="text-alarm">{errors.wps}</span>}
          {tried && errors.list && <span className="text-alarm" role="alert">{errors.list}</span>}
          {tried && errors.style && <span className="text-alarm" role="alert">{errors.style}</span>}
          {tried && missing > 0 && <span className="text-alarm" role="alert">{missing} adımda zorunlu alan eksik.</span>}
        </footer>
        <div className="sr-only" aria-live="polite">{announce}</div>
      </section>

      {runner.running ? (
        <RunningShimmer tool="plan_edit" label="adımlar bu stilin kamera diline çevriliyor…" />
      ) : !runner.record ? (
        <EmptyState icon={<Clapperboard className="size-5" />} title="Henüz kurgu planı yok" className="py-10">
          Örnek dört adımla hemen deneyebilirsiniz. <strong className="text-bone">Kurgu planı çıkar</strong>, her adımı süre, kamera
          hareketi ve geçişiyle bir çekime çevirir.
        </EmptyState>
      ) : runner.record.status === "error" ? (
        <RunError record={runner.record} onRetry={() => void runner.run(runner.record!.args, { select: true })}
          hint="Sunucunun mesajı aşağıda. Stil adı tanınmadıysa yukarıdan katalogdaki bir stili seçin; adımları kontrol edin." />
      ) : (
        <PlanResult record={runner.record} />
      )}
    </div>
  );
}

function BeatItem({ beat, index, count, error, onChange, onMove, onRemove }: {
  beat: Beat; index: number; count: number; error?: { vo?: string; show?: string };
  onChange: (p: Partial<Beat>) => void; onMove: (to: number) => void; onRemove: () => void;
}) {
  const controls = useDragControls();
  const id = beat.id;
  return (
    <Reorder.Item value={beat} dragListener={false} dragControls={controls} className="@container list-none rounded-xl bg-ink-0 p-3 sm:p-4">
      <div className="flex items-center gap-1.5">
        <button type="button" tabIndex={-1} aria-label={`${index + 1}. adımı sürükleyerek taşı`} title="Sürükleyerek sırala"
          onPointerDown={e => { e.preventDefault(); controls.start(e); }}
          className="-ml-1 flex size-8 cursor-grab touch-none items-center justify-center rounded-lg text-bone-3 hover:bg-ink-2 hover:text-bone active:cursor-grabbing">
          <GripVertical className="size-4" />
        </button>
        <span className="w-6 font-mono text-xs text-bone-3" aria-hidden>{pad(index + 1)}</span>
        <span className="size-2.5 shrink-0 rounded-full" style={{ background: roleColor(beat.role) }} aria-hidden />
        <label htmlFor={`${id}-role`} className="sr-only">{index + 1}. adımın rolü</label>
        <Select id={`${id}-role`} value={beat.role} onChange={e => onChange({ role: e.target.value as Beat["role"] })}
          className="h-8 w-auto min-w-0 border-transparent bg-transparent pl-1.5 text-sm font-semibold hover:bg-ink-2">
          {ROLES.map(r => <option key={r} value={r}>{ROLE_TR[r]} · {r}</option>)}
        </Select>
        <div className="ml-auto flex items-center">
          <IconButton id={`${id}-up`} label={`${index + 1}. adımı yukarı taşı`} disabled={index === 0} onClick={() => onMove(index - 1)}><ArrowUp className="size-4" /></IconButton>
          <IconButton id={`${id}-down`} label={`${index + 1}. adımı aşağı taşı`} disabled={index === count - 1} onClick={() => onMove(index + 1)}><ArrowDown className="size-4" /></IconButton>
          <IconButton label={`${index + 1}. adımı sil`} disabled={count <= 1} onClick={onRemove} className="hover:text-alarm"><Trash2 className="size-4" /></IconButton>
        </div>
      </div>
      <div className="mt-3 grid gap-4 @xl:grid-cols-2">
        <Field label="Seslendirme" htmlFor={`${id}-vo`} required
          hint={error?.vo ? <span id={`${id}-vo-err`} className="text-alarm">{error.vo}</span> : undefined}>
          <TextArea id={`${id}-vo`} rows={2} value={beat.vo} onChange={e => onChange({ vo: e.target.value })}
            placeholder="Tek bir sade bilgi. Örn. Kil yoğrulur ve çarkta biçimlenir."
            aria-required aria-invalid={!!error?.vo} aria-describedby={error?.vo ? `${id}-vo-err` : undefined}
            className={cn("min-h-0 bg-ink-1", error?.vo && "border-alarm/60")} />
        </Field>
        <Field label="Ekranda görülen" htmlFor={`${id}-show`} required
          hint={error?.show ? <span id={`${id}-show-err`} className="text-alarm">{error.show}</span> : undefined}>
          <TextArea id={`${id}-show`} rows={2} value={beat.show} onChange={e => onChange({ show: e.target.value })}
            placeholder="Çekimin kahramanı, somut olarak. Örn. dönen çarkta yükselen fincan"
            aria-required aria-invalid={!!error?.show} aria-describedby={error?.show ? `${id}-show-err` : undefined}
            className={cn("min-h-0 bg-ink-1", error?.show && "border-alarm/60")} />
        </Field>
      </div>
      {/* optional fields folded; their values stay visible in the summary */}
      <details className="group mt-3">
        <summary className="inline-flex max-w-full cursor-pointer list-none items-center gap-2 rounded-md py-1 pr-1.5 text-[13px] text-bone-2 hover:text-bone [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-3.5 shrink-0 text-bone-3 transition-transform group-open:rotate-90" aria-hidden />
          <span>Etiket ve kamera niyeti</span>
          {beat.label && <span className="truncate rounded bg-signal-soft px-1.5 text-xs font-medium text-signal-ink">{beat.label}</span>}
          {beat.intent && <span className="truncate font-mono text-[12px] text-bone-3">{beat.intent}</span>}
        </summary>
        <div className="mt-3 grid gap-4 @xl:grid-cols-2">
          <Field label="Etiket" htmlFor={`${id}-label`} hint={<span id={`${id}-label-hint`}>İsteğe bağlı; ekranda ne gösterildiğini adlandırır.</span>}>
            <TextInput id={`${id}-label`} aria-describedby={`${id}-label-hint`} value={beat.label} onChange={e => onChange({ label: e.target.value })} placeholder="ÇARK" className="bg-ink-1" />
          </Field>
          <Field label="Kamera niyeti" htmlFor={`${id}-intent`} hint={<span id={`${id}-intent-hint`}>İsteğe bağlı İngilizce anahtar kelimeler.</span>}>
            <TextInput id={`${id}-intent`} aria-describedby={`${id}-intent-hint`} value={beat.intent} onChange={e => onChange({ intent: e.target.value })} placeholder="inside, detail" className="bg-ink-1 font-mono" />
          </Field>
        </div>
      </details>
    </Reorder.Item>
  );
}

// ---------- result ----------
const PlanResult = memo(function PlanResult({ record }: { record: CallRecord }) {
  const plan = useMemo(() => parsePlan(record.result), [record]);
  const sum = planSummary(plan.shots, plan.total_s);
  const head = planHeader(plan.markdown);
  const [rulesOpen, setRulesOpen] = useState(false);

  return (
    <section aria-labelledby="plan-result-title" className="surface @container overflow-hidden">
      <header className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <h3 id="plan-result-title" className="text-lg leading-snug font-bold tracking-[-0.01em] text-balance text-bone">{head.title ?? "Kurgu planı"}</h3>
          {plan.shots.length > 0 && (
            // the server's own summary line when it sent one (it carries its advice), else the same totals counted here
            <p className="mt-2 max-w-[65ch] text-[15px] leading-relaxed text-bone-2">
              {head.note ?? `Toplam ≈ ${sec(sum.total)} · ${sum.shots} çekim · ${sum.cameras} farklı kamera hareketi`}
            </p>
          )}
          <p className="mt-2 flex items-center gap-2 font-mono text-xs text-bone-3">
            {fmtMs(record.ms)}{record.mode === "mock" && <Badge tone="think" className="font-sans">kayıtlı yanıt</Badge>}
          </p>
        </div>
        {plan.shots.length > 0 && <CopyButton text={JSON.stringify(plan.shots, null, 2)} label="Çekimleri kopyala (JSON)" />}
      </header>

      {plan.shots.length === 0 ? (
        <>
          <EmptyState title="Çekim listesi okunamadı">Yanıtta JSON çekim listesi bulunamadı. Sunucunun tam metni aşağıda.</EmptyState>
          <div className="border-t border-line px-5 py-6 sm:px-8">
            <Suspense fallback={<MarkdownFallback />}><Markdown>{plan.markdown}</Markdown></Suspense>
          </div>
        </>
      ) : (
        <>
          <div className="px-5 pb-6 sm:px-6">
            <Timeline shots={plan.shots} total={sum.total} />
          </div>
          <ShotList shots={plan.shots} />
        </>
      )}

      {plan.shots.length > 0 && (
        <details className="group border-t border-line" onToggle={e => setRulesOpen(e.currentTarget.open)}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-5 hover:bg-ink-2/60 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-base font-semibold tracking-[-0.01em] text-bone">Bu stilin kurgu kuralları</span>
              <span className="mt-0.5 block text-[13px] text-bone-3">Geçişler, etiketler, hareket kuralı, imza anı ve sinematik standart: sunucunun tam metni</span>
            </span>
            <Plus className="size-4 shrink-0 text-bone-3 transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          {rulesOpen && (
            <div className="border-t border-line px-5 py-6 sm:px-8">
              <Suspense fallback={<MarkdownFallback />}><Markdown>{plan.markdown}</Markdown></Suspense>
            </div>
          )}
        </details>
      )}
    </section>
  );
});

function Timeline({ shots, total }: { shots: PlanShot[]; total: number }) {
  const reduced = useReducedMotionPref();
  const [active, setActive] = useState<number | null>(null);
  const starts = useMemo(() => shots.reduce<number[]>((a, _s, i) => [...a, i ? a[i - 1]! + (shots[i - 1]!.duration_s || 0) : 0], []), [shots]);
  const roles = useMemo(() => [...new Set(shots.map(s => s.role))], [shots]);
  const cur = active === null ? null : shots[active];
  const jump = (n: number) => {
    const el = document.getElementById(`shot-${n}`);
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    el?.focus({ preventScroll: true });
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-bone">Zaman çizelgesi</h4>
        <ul className="flex flex-wrap items-center gap-3" aria-label="Rol renkleri">
          {roles.map(r => (
            <li key={r} className="flex items-center gap-1.5 text-xs text-bone-2">
              <span className="size-2 rounded-full" style={{ background: roleColor(r) }} aria-hidden />{ROLE_TR[r] ?? r}
            </li>
          ))}
        </ul>
      </div>
      <div role="group" aria-label={`Çekim zaman çizelgesi, toplam ${sec(total)}`} className="flex h-16 gap-1" onPointerLeave={() => setActive(null)}>
        {shots.map((s, i) => (
          <motion.button
            key={s.n}
            type="button"
            initial={reduced ? false : { opacity: 0, scaleY: 0.4 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: reduced ? 0 : i * 0.04, type: "spring", stiffness: 380, damping: 30 }}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => jump(s.n)}
            aria-label={`Çekim ${s.n}: ${ROLE_TR[s.role] ?? s.role}${s.step ? ` ${s.step}` : ""}, ${sec(s.duration_s)}. ${s.show}`}
            style={{ flexGrow: Math.max(s.duration_s, 0.1), flexBasis: 0, ["--c" as string]: roleColor(s.role) }}
            className={cn(
              "relative min-w-2 origin-bottom overflow-hidden rounded-lg border-t-[3px] border-[var(--c)] px-2 py-1.5 text-left transition-[background-color] duration-150",
              active === i ? "bg-[color-mix(in_oklab,var(--c)_26%,transparent)]" : "bg-[color-mix(in_oklab,var(--c)_12%,transparent)]",
            )}
          >
            <span className="block truncate font-mono text-[11px] text-bone">{pad(s.n)}</span>
            <span className="block truncate text-xs font-medium text-bone-2">{s.label ?? ""}</span>
          </motion.button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1 font-mono text-[11px] text-bone-3" aria-hidden>
        {shots.map((s, i) => (
          <span key={s.n} style={{ flexGrow: Math.max(s.duration_s, 0.1), flexBasis: 0 }} className="min-w-2 truncate">{sec(starts[i]!)}</span>
        ))}
        <span className="shrink-0">{sec(total)}</span>
      </div>
      <div className="mt-3 min-h-[3.25rem] rounded-lg bg-ink-2/60 px-3 py-2.5" aria-live="polite">
        {cur ? (
          <p className="text-[13px] leading-relaxed">
            <span className="font-mono text-bone">#{cur.n}</span>
            <span className="text-bone-3"> · {ROLE_TR[cur.role] ?? cur.role}{cur.step ? ` ${cur.step}` : ""} · {sec(starts[active!]!)}–{sec(starts[active!]! + cur.duration_s)} · </span>
            <span className="text-bone">{cur.show}</span>
            <span className="block truncate text-xs text-bone-2">{cur.camera}</span>
          </p>
        ) : (
          <p className="text-[13px] text-bone-3">Bir çekimin üzerine gelin ya da Tab ile odaklanın; tıklayınca ayrıntısına gider.</p>
        )}
      </div>
    </div>
  );
}

const ShotList = memo(function ShotList({ shots }: { shots: PlanShot[] }) {
  return (
    <ol className="divide-y divide-line border-t border-line" aria-label="Çekimler">
      {shots.map(s => (
        <li key={s.n} id={`shot-${s.n}`} tabIndex={-1}
          className="grid scroll-mt-24 gap-4 px-5 py-6 outline-none focus-visible:bg-ink-2/50 sm:px-6 @2xl:grid-cols-[96px_minmax(0,1fr)]">
          <div className="flex items-center gap-3 @2xl:flex-col @2xl:items-start @2xl:gap-2">
            <span className="text-3xl leading-none font-bold tracking-[-0.02em] text-bone tabular-nums">{pad(s.n)}</span>
            <span className="font-mono text-[13px] text-bone-2">{sec(s.duration_s)}</span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-ink-2 px-1.5 py-0.5 text-xs text-bone-2">
              <span className="size-2 rounded-full" style={{ background: roleColor(s.role) }} aria-hidden />
              {ROLE_TR[s.role] ?? s.role}{s.step ? ` ${s.step}` : ""}
            </span>
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
              <p className="min-w-0 flex-1 text-base leading-snug font-semibold text-bone">{s.show}</p>
              {s.label && <Badge tone="signal">{s.label}</Badge>}
            </div>
            <blockquote className="border-l-2 border-line-strong pl-3 text-[15px] leading-relaxed text-bone-2">“{s.vo}”</blockquote>
            <dl className="grid max-w-[80ch] gap-x-6 gap-y-3 text-sm @xl:grid-cols-2">
              <Meta k="Kamera (bu stilin dili)" className="@xl:col-span-2">
                <span className="text-bone">{s.camera}</span>
                {s.why && <span className="mt-0.5 block text-[13px] leading-relaxed text-bone-3">{s.why}</span>}
              </Meta>
              <Meta k="Giriş geçişi">{s.transition_in}</Meta>
              {s.native && <Meta k="Stile özgü hareket">{s.native}</Meta>}
              {s.shake && <Meta k="Darbe">{s.shake}</Meta>}
              {s.accents.length > 0 && <Meta k="Mikro-aksiyon">{s.accents.map(a => `${a} s`).join(" · ")}</Meta>}
            </dl>
          </div>
        </li>
      ))}
    </ol>
  );
});

function Meta({ k, children, className }: { k: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="mb-0.5 text-xs font-medium text-bone-3">{k}</dt>
      <dd className="break-words text-bone-2">{children}</dd>
    </div>
  );
}
