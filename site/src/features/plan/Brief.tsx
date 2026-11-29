// build_brief: request form built from the live inputSchema, and the brief as markdown with copy, download and outline.
import { memo, Suspense, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ChevronDown, Download, FileText, Play, Square } from "lucide-react";
import { Badge, Button, CopyButton, EmptyState, Field, Kbd, ModKey, Segmented, Select, TextArea, TextInput, ToolName } from "../../ui";
import { useStore } from "../../state/store";
import { useReducedMotionPref, useToolRunner } from "../../state/hooks";
import { fmtMs, resultText } from "../../mcp/parse";
import type { CallRecord, JsonSchema } from "../../mcp/types";
import { buildBriefArgs, detailsSummary, outlineOf, skillOptions, validateBrief, type BriefValues } from "./logic";
import { Markdown, MarkdownFallback, RunError, RunningShimmer, Swatch } from "./parts";

export type BriefForm = Omit<BriefValues, "style">;
type Runner = ReturnType<typeof useToolRunner>;

const EXAMPLES = [
  "Bir çay fincanının fabrikadan masaya yolculuğu",
  "Kalbimiz bir günde ne kadar kan pompalar?",
  "Bir vapurun sabah ilk seferi: iskeleden karşı kıyıya",
];
const ASPECTS = [
  { value: "16:9", label: "16:9" },
  { value: "9:16", label: "9:16" },
  { value: "1:1", label: "1:1" },
  { value: "", label: "boş" },
];
const enumOf = (p?: JsonSchema) => (p?.enum ?? []).map(String);

export default function BriefPane({ values, onChange, style, runner }: {
  values: BriefForm; onChange: (v: BriefForm) => void; style: string; runner: Runner;
}) {
  const tools = useStore(s => s.tools);
  const schema = tools.find(t => t.name === "build_brief")?.inputSchema;
  const props = schema?.properties ?? {};
  const [tried, setTried] = useState(false);
  const requestRef = useRef<HTMLTextAreaElement>(null);
  const durationRef = useRef<HTMLInputElement>(null);

  const full: BriefValues = { ...values, style };
  const errors = validateBrief(full);
  const shown = tried ? errors : {};
  const set = <K extends keyof BriefForm>(k: K, v: BriefForm[K]) => onChange({ ...values, [k]: v });
  const def = (k: string) => String(props[k]?.default ?? "");
  const folded = detailsSummary(values, props);

  const submit = () => {
    // commit aria-invalid / aria-describedby before focusing, so the field is announced with its error
    flushSync(() => setTried(true));
    if (errors.request) return requestRef.current?.focus();
    if (errors.duration_s) return durationRef.current?.focus();
    if (errors.style || !schema || runner.running) return;
    void runner.run(buildBriefArgs(schema, full), { select: true });
  };

  const enumSelect = (k: "music" | "mood", label: string, hint: string) => (
    <Field label={label} htmlFor={`brief-${k}`} hint={<span id={`brief-${k}-hint`}>{hint}</span>}>
      <Select id={`brief-${k}`} aria-describedby={`brief-${k}-hint`} value={values[k] || def(k)} onChange={e => set(k, e.target.value)} disabled={!schema}>
        {(enumOf(props[k]).length ? enumOf(props[k]) : [def(k)]).map(o => <option key={o} value={o}>{o}</option>)}
      </Select>
    </Field>
  );

  return (
    <div className="space-y-10">
      <section
        className="surface @container p-5 sm:p-6"
        aria-label="Brif formu"
        onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }}
      >
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Field label="İstek" htmlFor="brief-request" required
              hint={<span id="brief-request-hint" className={shown.request ? "text-alarm" : undefined}>{shown.request ?? "Filmin konusu, kendi cümlelerinizle. Hikâye sizin; stil yalnızca görünüşü verir."}</span>}>
              <TextArea
                ref={requestRef}
                id="brief-request"
                rows={3}
                value={values.request}
                onChange={e => set("request", e.target.value)}
                placeholder="Örn. Bir çay fincanının fabrikadan masaya yolculuğu"
                aria-required
                aria-invalid={!!shown.request}
                aria-describedby="brief-request-hint"
                className={shown.request ? "border-alarm/60 text-[15px]" : "text-[15px]"}
              />
            </Field>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="mr-0.5 text-xs text-bone-3">Örnek:</span>
              {EXAMPLES.map(x => (
                <button key={x} type="button" onClick={() => { set("request", x); requestRef.current?.focus(); }}
                  aria-pressed={values.request === x}
                  className="max-w-full truncate rounded-full bg-ink-2 px-3.5 py-1.5 text-xs text-bone-2 transition-colors hover:bg-ink-3 hover:text-bone aria-pressed:bg-signal-soft aria-pressed:text-bone">
                  {x}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-x-8 gap-y-7 @lg:grid-cols-2">
            <Field label={<>Süre <span className="font-normal text-bone-3">· isteğe bağlı</span></>} htmlFor="brief-duration"
              hint={<span id="brief-duration-hint" className={shown.duration_s ? "text-alarm" : undefined}>{shown.duration_s ?? "Boş bırakın: uzunluğu hikâye ve stil belirler. Saniye olarak yazın, örn. 45."}</span>}>
              <TextInput ref={durationRef} id="brief-duration" type="number" inputMode="decimal" min={1} max={600} step={1}
                value={values.duration_s} onChange={e => set("duration_s", e.target.value)} placeholder="Esnek"
                aria-invalid={!!shown.duration_s} aria-describedby="brief-duration-hint"
                className={shown.duration_s ? "border-alarm/60" : undefined} />
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-bone" aria-hidden>En-boy oranı</span>
              <Segmented id="brief-aspect" label="En-boy oranı" value={values.aspect} onChange={v => set("aspect", v)} options={ASPECTS} className="h-10 items-center self-start" />
              <p className="text-xs leading-relaxed text-bone-3">boş: kütüphanenin varsayılanı.</p>
            </div>
          </div>

          <SkillField values={enumOf(props.skill)} value={values.skill || def("skill")} onChange={v => set("skill", v)} />

          <details className="group -mx-2 rounded-xl">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-2 py-2 hover:bg-ink-2 [&::-webkit-details-marker]:hidden">
              <span className="text-[15px] font-semibold text-bone">Ayrıntılar</span>
              <span className="min-w-0 flex-1 truncate text-sm text-bone-3">
                {folded.length ? folded.join(" · ") : "dil, müzik, duygu: varsayılan"}
              </span>
              <ChevronDown className="size-4 shrink-0 text-bone-3 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="grid gap-x-8 gap-y-7 px-2 pt-5 pb-2 @lg:grid-cols-3">
              <Field label="Dil" htmlFor="brief-language" hint={<span id="brief-language-hint">Boşsa isteğin yazıldığı dil.</span>}>
                <TextInput id="brief-language" aria-describedby="brief-language-hint" value={values.language} onChange={e => set("language", e.target.value)} placeholder="isteğin dili" />
              </Field>
              {enumSelect("music", "Müzik türü", "auto: stilin kendi bandı; none: müziksiz.")}
              {enumSelect("mood", "Duygu", "auto: duyguyu istekten okur.")}
            </div>
          </details>

          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-bone-3">
              <ToolName name="build_brief" className="mr-1.5 rounded-md bg-ink-2 px-1.5 py-0.5 text-[12px] text-bone-2" />
              <ModKey /><span>+</span><Kbd>Enter</Kbd><span className="ml-1">ile çalıştır</span>
              {!schema && <span className="ml-2 text-think">Araç şeması bekleniyor…</span>}
              {tried && errors.style && <span className="ml-2 text-alarm">{errors.style}</span>}
            </p>
            <div className="flex items-center gap-2 sm:justify-end">
              {runner.running && (
                <Button type="button" size="lg" variant="ghost" onClick={runner.cancel} icon={<Square className="size-3.5" />}>İptal</Button>
              )}
              <Button type="button" variant="primary" size="lg" magnetic onClick={submit} disabled={!schema || runner.running}
                icon={<Play className="size-4" />} aria-busy={runner.running}>
                {runner.running ? "Brif hazırlanıyor…" : "Brif oluştur"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {runner.running ? (
        <RunningShimmer tool="build_brief" label="istek ve stil tek brifte birleşiyor…" />
      ) : !runner.record ? (
        <EmptyState icon={<FileText className="size-5" />} title="Henüz brif yok" className="py-10">
          İsteği yazıp <strong className="text-bone">Brif oluştur</strong>'a basın. Brif; skill'i, stilin kurallarını, iş akışını ve
          kullanılacak rehber, ses ve kit dosyalarını tek belgede toplar.
        </EmptyState>
      ) : runner.record.status === "error" ? (
        <RunError record={runner.record} onRetry={() => void runner.run(runner.record!.args, { select: true })}
          hint="Sunucunun mesajı aşağıda. Stil adı tanınmadıysa yukarıdan katalogdaki bir stili seçin." />
      ) : (
        <BriefResult record={runner.record} />
      )}
    </div>
  );
}

/** the schema's skill enum as radio cards; one value is shown as text, none (schema not loaded) renders nothing */
function SkillField({ values, value, onChange }: { values: string[]; value: string; onChange: (v: string) => void }) {
  const opts = skillOptions(values);
  if (!opts.length) return null;
  if (opts.length === 1) {
    const o = opts[0]!;
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-bone">Skill</span>
        <p className="text-[15px] text-bone">{o.title}{o.desc && <span className="block text-sm text-bone-2">{o.desc}</span>}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <span id="brief-skill-label" className="text-[13px] font-medium text-bone">Skill</span>
      <div role="radiogroup" aria-labelledby="brief-skill-label" className="grid gap-4 @lg:grid-cols-2">
        {opts.map(o => (
          <label key={o.value}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-line-strong bg-ink-1 p-4 transition-colors hover:bg-ink-2 has-checked:border-signal has-checked:bg-signal-soft">
            <input type="radio" name="brief-skill" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)}
              className="mt-1 size-4 shrink-0 accent-signal-ink" />
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold tracking-[-0.01em] text-bone">{o.title}</span>
              {o.desc && <span className="mt-0.5 block text-sm leading-relaxed text-bone-2">{o.desc}</span>}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

const BriefResult = memo(function BriefResult({ record }: { record: CallRecord }) {
  const md = useMemo(() => resultText(record.result), [record]);
  const outline = useMemo(() => outlineOf(md), [md]);
  const slug = String(record.args.style ?? "stil");
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();

  const download = () => {
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `brief-${slug.replace(/[^\p{L}\p{N}_-]+/gu, "-")}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const jump = (i: number) => {
    const h = bodyRef.current?.querySelectorAll("h2")[i];
    if (!h) return;
    h.setAttribute("tabindex", "-1");
    h.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    h.focus({ preventScroll: true });
  };

  return (
    <section aria-labelledby="brief-result-title" className="surface @container">
      <header className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <h3 id="brief-result-title" className="flex items-center gap-2.5 text-lg font-bold tracking-[-0.01em] text-bone">
            <Swatch slug={slug} className="h-4 w-6" />Üretim brifi · <code className="font-mono text-base font-normal text-bone-2">{slug}</code>
          </h3>
          <p className="mt-1.5 flex items-center gap-2 font-mono text-xs text-bone-3">
            {fmtMs(record.ms)}{record.mode === "mock" && <Badge tone="think" className="font-sans">kayıtlı yanıt</Badge>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={md} label="Kopyala" />
          <Button type="button" size="sm" variant="secondary" onClick={download} icon={<Download className="size-3.5" />} aria-label={`brief-${slug}.md olarak indir`}>
            <span className="hidden sm:inline">.md indir</span>
          </Button>
        </div>
      </header>
      <div className={outline.length > 1 ? "grid border-t border-line @3xl:grid-cols-[200px_minmax(0,1fr)]" : "border-t border-line"}>
        {outline.length > 1 && (
          <nav aria-label="Brif bölümleri" className="hidden @3xl:block">
            <div className="scroll-thin sticky top-[calc(var(--statusbar-h)+16px)] max-h-[calc(100dvh-var(--statusbar-h)-32px)] overflow-y-auto px-3 py-5">
              <div className="label mb-2 px-2">{outline.length} bölüm</div>
              <ol className="space-y-0.5">
                {outline.map((h, i) => (
                  <li key={i}>
                    <button type="button" onClick={() => jump(i)}
                      className="w-full rounded-md px-2 py-1.5 text-left text-[13px] leading-snug text-bone-2 transition-colors hover:bg-ink-2 hover:text-bone">
                      {h}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        )}
        <div ref={bodyRef} className="min-w-0 px-5 py-6 sm:px-8 sm:py-8">
          <Suspense fallback={<MarkdownFallback />}>
            <Markdown>{md}</Markdown>
          </Suspense>
        </div>
      </div>
    </section>
  );
});
