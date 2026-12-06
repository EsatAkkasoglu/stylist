// Command palette: Ctrl/⌘+K or "/" opens it. One combobox over views, tools, the styles (list_styles),
// guides (get_guide's enum) and actions, with a Turkish-insensitive fuzzy scorer (fuzzy.ts).
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import {
  ArrowRight, AudioWaveform, BookOpen, Boxes, Check, Clapperboard, Copy, LayoutGrid, Palette, PanelRight, Play, Plug, Radio,
  RotateCcw, Search, Trash2, Wrench,
} from "lucide-react";
import { callTool, connect, getState, ui, useStore, type ViewId } from "../../state/store";
import { useToolQuery } from "../../state/hooks";
import { parseStyles } from "../../mcp/parse";
import { PUBLIC_ENDPOINT } from "../../mcp/client";
import { hue, toolMeta, VIEWS } from "../../data/tools";
import { paletteOf } from "../../data/palettes";
import { categoryLabel, formatLabel } from "../../data/categories";
import { copyText } from "../../lib/clipboard";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { Kbd, ModKey, Skeleton } from "../../ui";
import { useModalFocus } from "../inspector/dialog";
import { matchFields, type Match } from "./fuzzy";

type GroupId = "views" | "tools" | "styles" | "guides" | "actions";
const GROUPS: { id: GroupId; title: string }[] = [
  { id: "views", title: "Görünümler" },
  { id: "tools", title: "Araçlar" },
  { id: "styles", title: "Stiller" },
  { id: "guides", title: "Rehberler" },
  { id: "actions", title: "Aksiyonlar" },
];
const LIMIT = 8;

interface Item {
  id: string;
  group: GroupId;
  label: string;
  sub?: string;
  /** mono tag on the right (slug, topic) */
  tag?: string;
  /** matched but not shown */
  extra?: string;
  mono?: boolean;
  icon: ReactNode;
  /** view hue (css colour) for the icon tile */
  hue?: string;
  /** shown on the active row */
  hint?: string;
  /** shown even when the query does not match (retry rows) */
  always?: boolean;
  /** return "keep" to leave the palette open */
  run: () => void | "keep";
}

// ponytail: same icons as Rail.tsx ICONS; share them from data/tools.ts if a third place needs them
const VIEW_ICON: Record<ViewId, ReactNode> = {
  overview: <LayoutGrid className="size-4" />, styles: <Palette className="size-4" />, plan: <Clapperboard className="size-4" />,
  sound: <AudioWaveform className="size-4" />, guides: <BookOpen className="size-4" />, kit: <Boxes className="size-4" />, connect: <Plug className="size-4" />,
};

const GUIDE_TR: Record<string, [string, string]> = {
  creative: ["Yaratıcı çıta", "konsept, kanca, C1–C11 kontrolleri"],
  music: ["Müzik", "tür, enerji eğrisi, sese göre seviye"],
  sound: ["Ses", "efekt seçimi, yerleşim, ducking, loudness"],
  motion: ["Hareket", "kamera rig'i, easing, G0–G6 kapıları"],
  "3d": ["Kodla 3D", "iskeletsiz rig, isteğe bağlı Blender"],
  blender: ["Blender üretimi", "karakter, rig, ağırlık, ölçülü kontrol"],
  operator: ["Operatör", "brief'ten finale ücretsiz araçlarla"],
  "cartoon-short": ["Kısa çizgi film", "20–60 sn dikey, seslendirmeye göre"],
  "longform-2d": ["Uzun 2D anlatım", "3–15 dk, 16:9"],
  draw: ["Kodla çizim", "stil tarifi, ton rampaları, gölge ve ışık şekilleri"],
};

const viewTr = (v: ViewId) => VIEWS.find(x => x.id === v)?.tr ?? v;

/** open a view; with sub, also write "#<view>/<sub>" for that view to read (App's hash sync leaves it alone) */
function go(view: ViewId, sub?: string) {
  ui.setView(view);   // App brings the workspace into view once the new view has committed
  if (sub) window.location.hash = `${view}/${encodeURIComponent(sub)}`;
}

function showInspector() {
  ui.openInspector(true);
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

function Hl({ text, indices }: { text: string; indices?: number[] }) {
  if (!indices?.length) return <>{text}</>;
  const on = new Set(indices);
  const parts: { s: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const hit = on.has(i), last = parts[parts.length - 1];
    if (last && last.hit === hit) last.s += text[i];
    else parts.push({ s: text[i]!, hit });
  }
  return <>{parts.map((p, i) => (p.hit ? <mark key={i} className="bg-transparent font-semibold text-signal-ink">{p.s}</mark> : <Fragment key={i}>{p.s}</Fragment>))}</>;
}

function Swatch({ colors }: { colors: string[] }) {
  return (
    <span className="flex size-4 overflow-hidden rounded-[4px] border border-line-strong" aria-hidden>
      {colors.map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
    </span>
  );
}

export default function CommandPalette() {
  const open = useStore(s => s.paletteOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") { e.preventDefault(); ui.togglePalette(); return; }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !getState().paletteOpen && !isTyping(e.target)) { e.preventDefault(); ui.openPalette(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <AnimatePresence>{open && <PaletteDialog key="cmdk" />}</AnimatePresence>;
}

function PaletteDialog() {
  const tools = useStore(s => s.tools);
  const mode = useStore(s => s.mode);
  const online = useStore(s => s.status === "online");
  const callCount = useStore(s => s.calls.length);
  const stylesQ = useToolQuery("list_styles", {});
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const byKeyboard = useRef(false);
  const close = () => ui.openPalette(false);
  // ends when the exit animation starts, so a modal opened from here (style sheet, inspector) keeps its focus
  useModalFocus(ref, useIsPresent(), close);

  const styles = useMemo(() => parseStyles(stylesQ.record?.result), [stylesQ.record]);
  const stylesFailed = stylesQ.record?.status === "error";
  const stylesLoading = online && stylesQ.loading && !styles.length;

  const items = useMemo<Item[]>(() => {
    const out: Item[] = VIEWS.map(v => ({
      id: `view-${v.id}`, group: "views", label: v.tr, sub: v.hint, extra: v.id, icon: VIEW_ICON[v.id], hue: hue(v.id), hint: "Görünümü aç", run: () => go(v.id),
    }));
    for (const t of [...tools].sort((a, b) => toolMeta(a.name).order - toolMeta(b.name).order)) {
      const m = toolMeta(t.name);
      out.push({ id: `tool-${t.name}`, group: "tools", label: t.name, mono: true, sub: m.tr, icon: <Wrench className="size-4" />, hue: hue(m.view), hint: `${viewTr(m.view)} görünümü`, run: () => go(m.view) });
      if (!t.inputSchema.required?.length)
        out.push({
          id: `run-${t.name}`, group: "tools", label: `Çalıştır: ${t.name}`, sub: "parametresiz, sonuç araç çağrılarında", icon: <Play className="size-4" />, hint: "Şimdi çalıştır",
          run: () => { void callTool(t.name, {}, { select: true }); showInspector(); },
        });
    }
    for (const s of styles) {
      const p = paletteOf(s.slug), cat = categoryLabel(s.category);
      out.push({
        id: `style-${s.slug}`, group: "styles", label: s.name, sub: `${cat} · ${formatLabel(s.format)}`, tag: s.slug, extra: s.category,
        icon: <Swatch colors={p.colors.length ? p.colors.slice(0, 3) : [p.tint]} />, hint: cat, run: () => go("styles", s.slug),
      });
    }
    if (stylesFailed)
      out.push({ id: "styles-retry", group: "styles", label: "Stil kataloğu yüklenemedi: tekrar dene", sub: "list_styles", always: true, icon: <RotateCcw className="size-4" />, run: () => { stylesQ.reload(); return "keep"; } });
    const topics = tools.find(t => t.name === "get_guide")?.inputSchema.properties?.topic?.enum ?? [];
    for (const raw of topics) {
      const topic = String(raw), tr = GUIDE_TR[topic];
      out.push({ id: `guide-${topic}`, group: "guides", label: tr?.[0] ?? topic, sub: tr?.[1], tag: topic, icon: <BookOpen className="size-4" />, hint: "Rehberi aç", run: () => go("guides", topic) });
    }
    out.push({
      id: "act-copy", group: "actions", label: copied ? "Kopyalandı" : "Uç noktayı kopyala", sub: PUBLIC_ENDPOINT, extra: "endpoint url mcp",
      icon: copied ? <Check className="size-4 text-live" /> : <Copy className="size-4" />, hint: "Panoya kopyala",
      run: () => { void copyText(PUBLIC_ENDPOINT).then(ok => { if (ok) { setCopied(true); setTimeout(close, 650); } }); return "keep"; },
    });
    out.push(mode === "live"
      ? { id: "act-mode", group: "actions", label: "Mock moda geç", sub: "kayıtlı gerçek yanıtlarla çalış", extra: "offline çevrimdışı", icon: <Radio className="size-4" />, run: () => void connect("mock") }
      : { id: "act-mode", group: "actions", label: "Canlı moda geç", sub: "gerçek /mcp uç noktasına bağlan", extra: "live online", icon: <Radio className="size-4" />, run: () => void connect("live") });
    out.push({ id: "act-inspector", group: "actions", label: "Araç çağrılarını aç", sub: `${callCount} kayıt`, extra: "inspector log", icon: <PanelRight className="size-4" />, run: showInspector });
    if (callCount)
      out.push({ id: "act-clear", group: "actions", label: "Kayıtları temizle", sub: `${callCount} kayıt silinir`, extra: "clear log", icon: <Trash2 className="size-4" />, run: ui.clearCalls });
    return out;
  }, [tools, styles, stylesFailed, stylesQ.reload, mode, callCount, copied]);

  const groups = useMemo(() => {
    const query = q.trim();
    return GROUPS.map(g => {
      const rows = items
        .filter(it => it.group === g.id)
        .map((it, order) => ({ it, order, m: it.always ? ({ score: 0, indices: [], field: -1 } as Match & { field: number }) : matchFields(query, [it.label, it.sub, it.tag, it.extra]) }))
        .filter((r): r is { it: Item; order: number; m: Match & { field: number } } => r.m !== null);
      if (query) rows.sort((a, b) => b.m.score - a.m.score || a.order - b.order);
      return { ...g, total: rows.filter(r => !r.it.always).length, rows: rows.slice(0, LIMIT) };
    }).filter(g => g.rows.length || (g.id === "styles" && stylesLoading && !query));
  }, [items, q, stylesLoading]);

  const flat = useMemo(() => groups.flatMap(g => g.rows), [groups]);
  const cur = Math.min(active, Math.max(0, flat.length - 1));
  const optId = (it: Item) => `cmdk-opt-${it.id}`;
  const activeItem = flat[cur]?.it;

  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => {
    if (!byKeyboard.current || !activeItem) return;
    byKeyboard.current = false;
    document.getElementById(optId(activeItem))?.scrollIntoView({ block: "nearest" });
  }, [activeItem]);

  const choose = (it: Item | undefined) => {
    if (!it) return;
    if (it.run() !== "keep") close();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!flat.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      byKeyboard.current = true;
      setActive((cur + (e.key === "ArrowDown" ? 1 : -1) + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(activeItem);
    }
  };

  let idx = -1;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[min(14vh,120px)]">
      <motion.div className="absolute inset-0 bg-bone/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cmdk-title"
        initial={{ opacity: 0, scale: 0.96, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: -4 }}
        transition={spring.snappy}
        className="glass relative flex max-h-[calc(100dvh-min(14vh,120px)-24px)] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl shadow-[0_32px_80px_-24px_rgb(56_42_28/0.35)]"
      >
        <h2 id="cmdk-title" className="sr-only">Komut paleti</h2>
        <div className="flex shrink-0 items-center gap-3 border-b border-line px-4">
          <Search className="size-4 shrink-0 text-bone-3" aria-hidden />
          <input
            data-autofocus
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="cmdk-list"
            aria-activedescendant={activeItem ? optId(activeItem) : undefined}
            aria-autocomplete="list"
            aria-label="Komut ara"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Görünüm, araç, stil ya da rehber ara"
            className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-bone placeholder:text-bone-3 focus:outline-none focus-visible:outline-none"
          />
          <Kbd className="hidden sm:inline-flex">esc</Kbd>
        </div>

        <motion.div ref={list} layoutScroll id="cmdk-list" role="listbox" aria-label="Sonuçlar" className="scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {groups.map(g => {
            const hid = `cmdk-h-${g.id}`;
            return (
              <div key={g.id} role="group" aria-labelledby={hid} className="pb-1">
                <div className="flex items-center justify-between px-3 pt-2.5 pb-1.5">
                  <span id={hid} className="text-xs font-semibold text-bone-3">{g.title}</span>
                  {g.total > 0 && <span className="text-xs tabular-nums text-bone-3" aria-hidden>{g.rows.length < g.total ? `${g.rows.length} / ${g.total}` : g.total}</span>}
                </div>
                {g.id === "styles" && stylesLoading && !g.rows.length && (
                  <div className="space-y-1.5 px-3 py-1" aria-hidden>
                    {[0, 1, 2].map(i => <Skeleton key={i} className="h-7" />)}
                  </div>
                )}
                {g.rows.map(({ it, m }) => {
                  idx++;
                  const i = idx, on = i === cur;
                  return (
                    <div
                      key={it.id}
                      id={optId(it)}
                      role="option"
                      aria-selected={on}
                      onPointerMove={() => { if (i !== cur) setActive(i); }}
                      onClick={() => choose(it)}
                      className={cn("relative flex h-12 cursor-pointer items-center gap-3 rounded-lg px-3 transition-colors", on ? "text-bone" : "text-bone-2")}
                    >
                      {on && <motion.span layoutId="cmdk-active" transition={spring.snappy} className="absolute inset-0 rounded-lg bg-ink-2" />}
                      <span
                        className={cn("relative flex size-7 shrink-0 items-center justify-center rounded-lg", !it.hue && (on ? "text-signal-ink" : "text-bone-3"))}
                        style={it.hue ? { color: it.hue, background: `color-mix(in oklab, ${it.hue} 12%, transparent)` } : undefined}
                      >{it.icon}</span>
                      <span className="relative min-w-0 flex-1 truncate">
                        <span className={it.mono ? "font-mono text-[13px]" : "text-sm"}><Hl text={it.label} indices={m.field === 0 ? m.indices : undefined} /></span>
                        {it.sub && <span className="ml-2 text-[13px] text-bone-3"><Hl text={it.sub} indices={m.field === 1 ? m.indices : undefined} /></span>}
                      </span>
                      {on && it.hint && <span className="relative hidden shrink-0 text-xs text-bone-3 md:inline">{it.hint}</span>}
                      {it.tag && <span className="relative shrink-0 text-xs text-bone-3"><Hl text={it.tag} indices={m.field === 2 ? m.indices : undefined} /></span>}
                      {on && <ArrowRight className="relative size-3.5 shrink-0 text-bone-3" aria-hidden />}
                    </div>
                  );
                })}
              </div>
            );
          })}
          {!flat.length && !stylesLoading && (
            <div role="status" className="px-6 py-10 text-center">
              <p className="text-sm font-semibold text-bone">“{q.trim()}” için sonuç yok</p>
              <p className="mt-1.5 text-[13px] text-bone-2">Stil adı (Türkçe ya da İngilizce), araç adı (ör. search_sfx) veya rehber konusu deneyin.</p>
            </div>
          )}
        </motion.div>

        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs text-bone-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> gezin</span>
            <span className="flex items-center gap-1"><Kbd>↵</Kbd> seç</span>
            <span className="flex items-center gap-1"><Kbd>esc</Kbd> kapat</span>
          </div>
          <span className="hidden items-center gap-1 sm:flex"><ModKey /><Kbd>K</Kbd> aç / kapat</span>
        </footer>
      </motion.div>
    </div>
  );
}
