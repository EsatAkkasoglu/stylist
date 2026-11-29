// Overview: how the router works (pipeline diagram) and one card per tool from the live tools/list. Each card shows
// the Turkish title, blurb and a "Dene" link; the raw description, annotations, parameters and JSON schema sit
// behind its "Şema" disclosure.
import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, AudioWaveform, BookOpen, Braces, Clapperboard, LayoutGrid, Package, Palette, RotateCcw, ScrollText, Unplug, Wrench } from "lucide-react";
import { Badge, Button, EmptyState, JsonView, SectionHeading, Skeleton, TiltCard } from "../../ui";
import { connect, ui, useStore } from "../../state/store";
import { useReducedMotionPref } from "../../state/hooks";
import { hue, TOOL_META, toolMeta, VIEWS } from "../../data/tools";
import { EASE_OUT_EXPO, itemVariants, listVariants } from "../../lib/motion";
import { cn } from "../../lib/cn";
import type { JsonSchema, McpTool } from "../../mcp/types";

const ICONS: Record<string, typeof Wrench> = {
  build_brief: ScrollText, list_styles: LayoutGrid, get_style: Palette, plan_edit: Clapperboard,
  get_guide: BookOpen, search_sfx: AudioWaveform, get_kit: Package,
};
const PIPE = Object.entries(TOOL_META).sort((a, b) => a[1].order - b[1].order);
const viewName = (id: string) => VIEWS.find(v => v.id === id)?.tr ?? id;
const tint = (c: string, pct = 12) => `color-mix(in oklab, ${c} ${pct}%, transparent)`;

interface Param { name: string; type: string; required: boolean; enumCount: number; def?: unknown; children?: Param[] }
function paramsOf(s: JsonSchema): Param[] {
  return Object.entries(s.properties ?? {}).map(([name, p]) => {
    const t = Array.isArray(p.type) ? p.type.join(" | ") : p.type ?? (p.anyOf ? "anyOf" : "");
    const item = p.items;
    return {
      name,
      type: t === "array" && item?.type ? `${String(item.type)}[]` : t,
      required: !!s.required?.includes(name),
      enumCount: p.enum?.length ?? item?.enum?.length ?? 0,
      def: p.default,
      children: item?.properties ? paramsOf(item) : undefined,
    };
  });
}

const GRID = "grid grid-cols-1 gap-4 @2xl:grid-cols-2 @2xl:gap-5";

export default function Overview() {
  const status = useStore(s => s.status);
  const tools = useStore(s => s.tools);
  const sorted = useMemo(() => [...tools].sort((a, b) => toolMeta(a.name).order - toolMeta(b.name).order), [tools]);

  return (
    <div className="@container flex flex-col gap-10 @2xl:gap-12">
      <div className="flex flex-col gap-10">
        <SectionHeading className="mb-0" title="Yedi araç, tek akış">
          Her film <code className="font-mono text-[0.9em] text-bone">build_brief</code> ile başlar; diğer altı aracı sizin Claude'unuz gerektikçe çağırır.
        </SectionHeading>
        <Pipeline />
      </div>

      {status === "offline" ? (
        <EmptyState className="surface" icon={<Unplug className="size-5" />} title="Yönlendiriciye bağlı değil"
          action={<div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="primary" onClick={() => connect("live")} icon={<RotateCcw className="size-3.5" />}>Yeniden bağlan</Button>
            <Button size="sm" onClick={() => connect("mock")}>Kayıtlı yanıtlarla aç</Button>
          </div>}>
          Araç kartları canlı <code className="font-mono text-[13px] text-bone">tools/list</code> yanıtından gelir. Bağlantı kurulunca burada görünür.
        </EmptyState>
      ) : status === "connecting" ? (
        <ul className={GRID} aria-busy="true" aria-label="Araçlar yükleniyor">
          {PIPE.map(([name], i) => (
            <li key={name} className={cn("surface space-y-4 p-5 sm:p-6", i === 0 && "@2xl:col-span-2")}>
              <div className="flex items-center gap-3"><Skeleton className="size-10 rounded-xl" /><Skeleton className="h-5 w-40" /></div>
              <Skeleton className="h-4" /><Skeleton className="h-4 w-3/4" />
              <div className="flex justify-between pt-2"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-20" /></div>
            </li>
          ))}
        </ul>
      ) : sorted.length === 0 ? (
        <EmptyState className="surface" icon={<Wrench className="size-5" />} title="tools/list boş döndü"
          action={<Button size="sm" onClick={() => connect()} icon={<RotateCcw className="size-3.5" />}>Yeniden bağlan</Button>}>
          Sunucu bağlandı ama hiç araç bildirmedi. Uç noktanın Stylist yönlendiricisi olduğunu kontrol edin.
        </EmptyState>
      ) : (
        <motion.ul variants={listVariants} initial="initial" animate="animate" className={GRID}>
          {sorted.map((t, i) => <ToolCard key={t.name} tool={t} featured={i === 0 && t.name === "build_brief"} />)}
        </motion.ul>
      )}
    </div>
  );
}

// ---------- pipeline diagram ----------
function Pipeline() {
  const pulse = useStore(s => s.pulse);
  const reduced = useReducedMotionPref();
  const draw = { duration: reduced ? 0 : 1.1, ease: EASE_OUT_EXPO, delay: 0.15 };
  return (
    <figure className="surface overflow-hidden p-5 sm:p-6 @2xl:px-8 @2xl:py-7" aria-labelledby="pipe-cap">
      <figcaption id="pipe-cap" className="mb-6 max-w-[65ch] text-[15px] leading-relaxed text-bone-2">
        <span className="font-semibold text-bone">Bir film nasıl yönlendirilir.</span> Yönlendirici model çalıştırmaz ve render etmez; yalnızca metin ve kod döndürür.
      </figcaption>

      <div className="relative">
        {/* horizontal rail: from the first node's centre to the last's (column centres of a 7-col grid) */}
        <div aria-hidden className="absolute top-[8px] right-[calc(100%/14)] left-[calc(100%/14)] hidden h-3 overflow-hidden @xl:block">
          <motion.div className="absolute inset-x-0 top-1/2 h-px origin-left bg-gradient-to-r from-signal via-line-strong to-line-strong" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={draw} />
          {!reduced && (
            <motion.div className="absolute inset-0" initial={{ x: "0%" }} animate={{ x: "100%" }} transition={{ duration: 3.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.2, delay: 1.2 }}>
              <span className="absolute top-1/2 left-0 h-[3px] w-10 -translate-x-full -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent to-signal" />
            </motion.div>
          )}
        </div>
        {/* vertical rail on narrow containers */}
        <div aria-hidden className="absolute top-[14px] bottom-[14px] left-[8px] w-3 overflow-hidden @xl:hidden">
          <motion.div className="absolute inset-y-0 left-1/2 w-px origin-top bg-gradient-to-b from-signal via-line-strong to-line-strong" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={draw} />
          {!reduced && (
            <motion.div className="absolute inset-0" initial={{ y: "0%" }} animate={{ y: "100%" }} transition={{ duration: 3.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.2, delay: 1.2 }}>
              <span className="absolute top-0 left-1/2 h-10 w-[3px] -translate-x-1/2 -translate-y-full rounded-full bg-gradient-to-b from-transparent to-signal" />
            </motion.div>
          )}
        </div>

        <motion.ol variants={listVariants} initial="initial" animate="animate" className="relative grid grid-cols-1 gap-5 @xl:grid-cols-7 @xl:gap-0">
          {PIPE.map(([name, m], i) => {
            const entry = i === 0;
            const flash = pulse?.tool === name ? pulse.at : null;
            const c = hue(m.view);
            return (
              <motion.li key={name} variants={itemVariants}>
                <button type="button" onClick={() => ui.setView(m.view)}
                  className="group flex w-full items-start gap-3 rounded-lg text-left @xl:flex-col @xl:items-center @xl:gap-2.5 @xl:px-1 @xl:text-center">
                  <span className="relative flex size-7 shrink-0 items-center justify-center">
                    {flash !== null && !reduced && (
                      <motion.span key={flash} className="absolute inset-0 rounded-full border-2" style={{ borderColor: c }} initial={{ scale: 0.6, opacity: 0.9 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.9, ease: EASE_OUT_EXPO }} />
                    )}
                    {entry
                      ? <span className="size-3.5 rotate-45 rounded-[3px] bg-signal shadow-[0_0_0_4px_var(--color-ink-1)] transition-transform duration-200 group-hover:scale-110" />
                      : <span className="size-3 rounded-full border-2 bg-ink-1 shadow-[0_0_0_4px_var(--color-ink-1)] transition-transform duration-200 group-hover:scale-125" style={{ borderColor: c }} />}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5 @xl:items-center">
                    <span className={cn("text-[15px] leading-snug text-bone @xl:text-sm", entry ? "font-bold" : "font-medium")}>{m.tr}</span>
                    <span className="font-mono text-xs text-bone-3 group-hover:text-bone-2 @xl:text-[11px]">{name}</span>
                    <span className="sr-only">. {viewName(m.view)} görünümünü aç</span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </motion.ol>
      </div>
    </figure>
  );
}

// ---------- tool card ----------
const ANNOT: { key: keyof NonNullable<McpTool["annotations"]>; when: boolean; label: string; tone: "live" | "neutral" | "alarm" }[] = [
  { key: "readOnlyHint", when: true, label: "salt okunur", tone: "live" },
  { key: "destructiveHint", when: false, label: "yıkıcı değil", tone: "neutral" },
  { key: "destructiveHint", when: true, label: "yıkıcı", tone: "alarm" },
  { key: "idempotentHint", when: true, label: "tekrarlanabilir", tone: "neutral" },
  { key: "openWorldHint", when: false, label: "dış ağa çıkmaz", tone: "neutral" },
  { key: "openWorldHint", when: true, label: "dış ağa çıkar", tone: "neutral" },
];

function ToolCard({ tool, featured }: { tool: McpTool; featured: boolean }) {
  const m = toolMeta(tool.name);
  const Icon = ICONS[tool.name] ?? Wrench;
  const params = useMemo(() => paramsOf(tool.inputSchema), [tool.inputSchema]);
  const [open, setOpen] = useState(false);
  const schemaId = useId();
  const badges = ANNOT.filter(a => tool.annotations?.[a.key] === a.when);
  const c = hue(m.view);
  return (
    <motion.li variants={itemVariants} className={cn(featured && "@2xl:col-span-2")}>
      {/* ponytail: spotlight off (glow transparent); a warm radial reads as a smudge on paper */}
      <TiltCard max={featured ? 1.5 : 2.5} glow="transparent" interactive={!open} className="flex flex-col p-5 sm:p-6">
        <div className="relative flex items-center gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ background: tint(c), color: c }}>
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h3 className="text-lg leading-tight font-bold tracking-[-0.01em] text-bone">{m.tr}</h3>
            <code className="rounded-md bg-ink-2 px-1.5 py-0.5 font-mono text-[12px] text-bone-2">{tool.name}</code>
          </div>
        </div>

        {m.blurb && <p className={cn("relative mt-4 max-w-[65ch] text-[15px] leading-relaxed text-pretty text-bone-2", featured && "@2xl:text-base")}>{m.blurb}</p>}

        <div className="relative mt-auto flex items-center justify-between gap-2 pt-6">
          <button type="button" aria-expanded={open} aria-controls={schemaId} onClick={() => setOpen(o => !o)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 -ml-2 text-[13px] font-medium text-bone-3 transition-colors hover:bg-ink-2 hover:text-bone">
            <Braces className="size-3.5" aria-hidden />Şema
          </button>
          <Button size="sm" variant={featured ? "primary" : "secondary"} onClick={() => ui.setView(m.view)} aria-label={`Dene: ${tool.name}, ${viewName(m.view)} görünümünde`}>
            Dene <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={schemaId} key="schema" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}
              className="relative mt-4 space-y-4 border-t border-line pt-4" aria-label={`${tool.name} giriş şeması`} role="region">
              {tool.description && (
                <p lang="en" className="max-w-[65ch] text-[13px] leading-relaxed text-bone-2">
                  {tool.title && <span className="font-semibold text-bone">{tool.title}. </span>}{tool.description}
                </p>
              )}
              {badges.length > 0 && <div className="flex flex-wrap gap-1">{badges.map(b => <Badge key={b.label} tone={b.tone}>{b.label}</Badge>)}</div>}
              <div>
                <div className="label mb-1.5">Parametreler · {params.length}</div>
                {params.length ? (
                  <ul className={cn("grid grid-cols-1 gap-x-6", featured && "@2xl:grid-cols-2")}>
                    {params.map(p => <ParamRow key={p.name} p={p} />)}
                  </ul>
                ) : <p className="text-[13px] text-bone-3">Parametre almaz.</p>}
              </div>
              <div className="scroll-thin max-h-80 overflow-auto rounded-lg bg-ink-0 p-3 pl-6 font-mono text-[12px] leading-relaxed">
                <JsonView value={tool.inputSchema} defaultOpen={1} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </TiltCard>
    </motion.li>
  );
}

function ParamRow({ p, nested = false }: { p: Param; nested?: boolean }) {
  return (
    <li className={cn("min-w-0 py-1", !nested && "border-b border-line last:border-b-0")}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <code className="font-mono text-[12.5px] text-bone">
          {p.name}{p.required && <><span className="text-signal-ink" aria-hidden>*</span><span className="sr-only"> (zorunlu)</span></>}
        </code>
        {p.type && <span className="font-mono text-[11px] text-bone-3">{p.type}</span>}
        {p.enumCount > 0 && <Badge>{p.enumCount} seçenek</Badge>}
        {p.def !== undefined && <span className="font-mono text-[11px] text-bone-3">= {JSON.stringify(p.def)}</span>}
      </div>
      {p.children && (
        <ul className="mt-1 ml-1 border-l border-line pl-3">
          {p.children.map(c => <ParamRow key={c.name} p={c} nested />)}
        </ul>
      )}
    </li>
  );
}
