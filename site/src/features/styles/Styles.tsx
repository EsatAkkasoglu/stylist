// Styles view: the list_styles catalog with search, category chips and filters; a card opens the get_style sheet.
// Deep link: #styles/<slug> opens that style (the command palette uses it); closing sets #styles.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { AlertTriangle, RotateCcw, Search, SearchX, SlidersHorizontal, Unplug, X } from "lucide-react";
import { Badge, Button, EmptyState, SectionHeading, Segmented, Select, Skeleton, TiltCard } from "../../ui";
import { useToolQuery } from "../../state/hooks";
import { connect, hashParam, useStore } from "../../state/store";
import { parseStyles, resultText } from "../../mcp/parse";
import type { StyleSummary } from "../../mcp/types";
import { paletteOf } from "../../data/palettes";
import { categoryLabel, formatLabel } from "../../data/categories";
import { cn } from "../../lib/cn";
import { applyFilters, categoryCounts, EMPTY_FILTERS, hexA, indexStyles, threeDLabel, threeDModes, type Filters, type SortKey } from "./catalog";
import { PaletteField } from "./PaletteField";
import { PreviewMedia } from "./PreviewMedia";
import { FilmPlayer } from "./FilmPlayer";
import { previewOf, type Preview } from "./preview";
import { StyleSheet } from "./StyleSheet";

export default function Styles() {
  const status = useStore(s => s.status);
  const { record, loading, reload } = useToolQuery("list_styles");
  const rows = useMemo(() => parseStyles(record?.result), [record]);
  const indexed = useMemo(() => indexStyles(rows), [rows]);
  const cats = useMemo(() => categoryCounts(rows), [rows]);
  const modes = useMemo(() => threeDModes(rows), [rows]);
  const [f, setF] = useState<Filters>(EMPTY_FILTERS);
  const list = useMemo(() => applyFilters(indexed, f), [indexed, f]);
  const set = useCallback(<K extends keyof Filters>(k: K, v: Filters[K]) => setF(p => ({ ...p, [k]: v })), []);
  const dirty = f.q !== "" || f.category !== null || f.noImages || f.threeD !== "";

  // open sheet <-> hash
  const [open, setOpen] = useState<{ slug: string; shared: boolean } | null>(() => { const s = hashParam("styles"); return s ? { slug: s, shared: false } : null; });
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const read = () => { const s = hashParam("styles"); setOpen(o => (s ? (o?.slug === s ? o : { slug: s, shared: false }) : null)); };
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const [film, setFilm] = useState<{ p: Preview; name: string } | null>(null);
  const playFilm = useCallback((p: Preview, name: string) => setFilm({ p, name }), []);
  const openStyle = useCallback((slug: string, el: HTMLElement) => {
    returnFocus.current = el;
    history.replaceState(null, "", `#styles/${encodeURIComponent(slug)}`);
    setOpen({ slug, shared: true });
  }, []);
  const close = useCallback(() => {
    const slug = hashParam("styles");
    history.replaceState(null, "", "#styles");
    setOpen(null);
    const el = returnFocus.current;
    returnFocus.current = null;
    // opened by a deep link or the palette: no card to go back to, so land on that style's card or the search field
    requestAnimationFrame(() => {
      if (el?.isConnected) { el.focus({ preventScroll: true }); return; }
      const card = slug ? document.querySelector<HTMLElement>(`[data-slug="${CSS.escape(slug)}"] h3 button`) : null;
      (card ?? document.getElementById("style-q"))?.focus();
    });
  }, []);
  const brief = useCallback((slug: string) => {
    returnFocus.current = null;
    history.replaceState(null, "", "#styles");
    setOpen(null);
    // one history entry: App's hashchange listener switches the view, Plan reads the slug from the hash
    window.location.hash = `plan/${encodeURIComponent(slug)}`;
  }, []);
  const summary = open ? rows.find(r => r.slug === open.slug) : undefined;

  const total = rows.length;
  let body: React.ReactNode;
  if (status === "offline" && !record) {
    body = (
      <EmptyState className="surface" icon={<Unplug className="size-5" />} title="Yönlendiriciye bağlı değil"
        action={<div className="flex flex-wrap justify-center gap-2"><Button size="sm" variant="primary" onClick={() => connect("live")} icon={<RotateCcw className="size-3.5" />}>Yeniden bağlan</Button><Button size="sm" onClick={() => connect("mock")}>Kayıtlı yanıtlarla aç</Button></div>}>
        Katalog list_styles aracından gelir. Bağlantı kurulunca stiller burada listelenir.
      </EmptyState>
    );
  } else if (record?.error) {
    body = (
      <EmptyState className="surface" icon={<Unplug className="size-5" />} title="list_styles yanıt vermedi"
        action={<Button size="sm" onClick={reload} icon={<RotateCcw className="size-3.5" />}>Tekrar dene</Button>}>
        <span className="font-mono text-xs">{record.error}</span>
      </EmptyState>
    );
  } else if (record?.result?.isError) {
    body = (
      <div role="alert" className="surface p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-alarm"><AlertTriangle className="size-4" aria-hidden />list_styles hata döndürdü</div>
        <pre className="mt-2 font-mono text-xs whitespace-pre-wrap text-bone-2">{resultText(record.result)}</pre>
        <Button size="sm" className="mt-3" onClick={reload} icon={<RotateCcw className="size-3.5" />}>Tekrar dene</Button>
      </div>
    );
  } else if (loading || !record) {
    body = (
      <div role="status" className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @xl:gap-5 @3xl:grid-cols-3 @6xl:grid-cols-4" aria-busy="true" aria-label="Stiller yükleniyor">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="surface overflow-hidden"><Skeleton className="m-2 mb-0 h-32 rounded-[11px]" /><div className="space-y-2.5 px-5 pt-4 pb-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-3.5 w-1/2" /><Skeleton className="mt-5 h-3 w-24" /></div></div>
        ))}
      </div>
    );
  } else if (!total) {
    body = <EmptyState className="surface" icon={<SearchX className="size-5" />} title="Katalog boş döndü" action={<Button size="sm" onClick={reload}>Tekrar dene</Button>}>list_styles hiç stil döndürmedi.</EmptyState>;
  } else if (!list.length) {
    body = (
      <EmptyState className="surface" icon={<SearchX className="size-5" />} title="Bu filtrelerle stil yok"
        action={<Button size="sm" onClick={() => setF(EMPTY_FILTERS)} icon={<X className="size-3.5" />}>Filtreleri temizle</Button>}>
        {f.q ? <>“{f.q}” için eşleşme bulunamadı. Daha kısa bir kelime deneyin ya da kategori ve 3D filtresini kaldırın.</> : "Kategori ve filtre birleşimi hiçbir stile uymuyor."}
      </EmptyState>
    );
  } else {
    body = (
      <ul className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @xl:gap-5 @3xl:grid-cols-3 @6xl:grid-cols-4">
        {list.map((s, i) => <StyleCard key={s.slug} s={s} eager={i < 4} onOpen={openStyle} onPlay={playFilm} />)}
      </ul>
    );
  }

  return (
    <div className="@container">
      <SectionHeading title="Her stilin kendi paleti, kendi kamerası">
        {total > 0 ? `${total} film stili` : "Film stilleri"}, her biri kendi renkleri ve kamera diliyle. Birini açın: paleti, kuralları ve tam STYLE.md'yi görün,
        sonra o stille brif oluşturun.
      </SectionHeading>

      {total > 0 && (
        <Toolbar f={f} set={set} setF={setF} cats={cats} modes={modes} total={total} shown={list.length} dirty={dirty} />
      )}

      {body}

      <AnimatePresence>
        {open && <StyleSheet key="sheet" slug={open.slug} shared={open.shared} summary={summary} onClose={close} onBrief={brief} onFilm={playFilm} />}
      </AnimatePresence>
      {film && <FilmPlayer p={film.p} name={film.name} onClose={() => setFilm(null)} />}
    </div>
  );
}

function Toolbar({ f, set, setF, cats, modes, total, shown, dirty }: {
  f: Filters; set: <K extends keyof Filters>(k: K, v: Filters[K]) => void; setF: (f: Filters) => void;
  cats: [string, number][]; modes: string[]; total: number; shown: number; dirty: boolean;
}) {
  // ponytail: the rarely used filters fold behind one toggle; the count on it keeps hidden filters from narrowing silently
  const [more, setMore] = useState(false);
  const active = Number(f.noImages) + Number(f.threeD !== "");
  return (
    <div role="search" aria-label="Stil filtreleri" className="glass relative z-20 @xl:sticky @xl:top-[calc(var(--statusbar-h)+8px)] mb-8 flex flex-col gap-2.5 rounded-2xl p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 basis-full @lg:basis-0 @lg:flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-bone-3" aria-hidden />
          <label htmlFor="style-q" className="sr-only">Stil ara</label>
          <input
            id="style-q" type="search" value={f.q} onChange={e => set("q", e.target.value)} autoComplete="off" spellCheck={false}
            placeholder="Stil ara… örn. harita, ink, keynote"
            className="h-10 w-full rounded-[10px] border border-line-strong bg-ink-1 pr-3 pl-9 text-[15px] text-bone placeholder:text-bone-3 transition-colors hover:border-bone-3/50 focus:border-signal focus:ring-2 focus:ring-signal/25 focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {f.q && (
            <button type="button" onClick={() => set("q", "")} aria-label="Aramayı temizle" className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-bone-3 hover:bg-ink-2 hover:text-bone">
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <button type="button" aria-expanded={more} aria-controls="style-more" onClick={() => setMore(!more)}
          className={cn("inline-flex h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-medium transition-colors hover:bg-ink-2 hover:text-bone", more || active ? "text-bone" : "text-bone-2")}>
          <SlidersHorizontal className="size-4" aria-hidden />
          Filtreler
          {active > 0 && <span className="inline-flex size-5 items-center justify-center rounded-full bg-bone text-[11px] font-semibold text-ink-0 tabular-nums">{active}</span>}
        </button>
        <div className="ml-auto flex items-center gap-3 pr-1.5">
          {dirty && <button type="button" onClick={() => setF({ ...EMPTY_FILTERS, sort: f.sort })} className="text-[13px] text-bone-3 underline-offset-4 hover:text-bone hover:underline">Temizle</button>}
          <p aria-live="polite" className="text-sm whitespace-nowrap text-bone-3 tabular-nums"><span className="font-semibold text-bone">{shown}</span> / {total} stil</p>
        </div>
      </div>

      {/* always rendered (hidden when closed) so aria-controls never points at a missing id */}
      <div id="style-more" hidden={!more} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[10px] bg-ink-1/70 px-3 py-2.5 [&[hidden]]:hidden">
        <button type="button" role="switch" aria-checked={f.noImages} onClick={() => set("noImages", !f.noImages)} className="inline-flex items-center gap-2 text-sm text-bone-2 hover:text-bone">
          <span className={cn("relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors", f.noImages ? "border-signal bg-signal" : "border-line-strong bg-ink-2")}>
            <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-ink-1 shadow-[0_1px_2px_rgb(56_42_28/0.25)] transition-transform duration-200", f.noImages && "translate-x-4")} />
          </span>
          Görsel üretici gerekmez
        </button>
        <div className="flex items-center gap-2">
          <label htmlFor="style-3d" className="text-sm text-bone-2">3D</label>
          <Select id="style-3d" value={f.threeD} onChange={e => set("threeD", e.target.value)} className="h-8 w-auto! py-0 text-[13px]">
            <option value="">Tümü</option>
            {modes.map(m => <option key={m} value={m}>{threeDLabel(m)}</option>)}
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-bone-2" aria-hidden>Sırala</span>
          <Segmented<SortKey> id="style-sort" label="Sıralama" value={f.sort} onChange={v => set("sort", v)} size="sm" options={[{ value: "az", label: "A–Z" }, { value: "category", label: "Kategori" }]} />
        </div>
      </div>

      <div className="relative -mx-2.5">
        <div role="group" aria-label="Kategori" className="no-scrollbar flex gap-2 overflow-x-auto px-2.5 [mask-image:linear-gradient(90deg,transparent,#000_10px,#000_calc(100%-24px),transparent)]">
          <Chip on={f.category === null} onClick={() => set("category", null)} label="Tümü" count={total} />
          {cats.map(([c, n]) => <Chip key={c} on={f.category === c} onClick={() => set("category", f.category === c ? null : c)} label={categoryLabel(c)} count={n} />)}
        </div>
      </div>
    </div>
  );
}

function Chip({ on, onClick, label, count }: { on: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors",
        on ? "bg-bone font-medium text-ink-0" : "text-bone-2 hover:bg-ink-2 hover:text-bone")}>
      {label}<span className={cn("text-xs tabular-nums", on ? "text-ink-3" : "text-bone-3")}>{count}</span>
    </button>
  );
}

// The whole card is the action (the title button stretches over it); no per-card button, so a grid of cards stays calm.
const StyleCard = memo(function StyleCard({ s, eager, onOpen, onPlay }: {
  s: StyleSummary; eager: boolean; onOpen: (slug: string, el: HTMLElement) => void; onPlay: (p: Preview, name: string) => void;
}) {
  const tint = paletteOf(s.slug).tint;
  const p = previewOf(s.slug);
  const [hover, setHover] = useState(false);
  return (
    <li data-slug={s.slug} className="group" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 330px" }}
      onPointerEnter={p ? e => { if (e.pointerType === "mouse") setHover(true); } : undefined}
      onPointerLeave={p ? () => setHover(false) : undefined}>
      {/* the ring sits inside the card: content-visibility's paint containment clips anything drawn outside the li */}
      <TiltCard max={3} glow={hexA(tint, 0.12)} className="flex flex-col has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-signal">
        {p
          ? <PreviewMedia p={p} slug={s.slug} name={s.name} armed={hover} eager={eager} onPlay={() => onPlay(p, s.name)} />
          : <PaletteField slug={s.slug} layoutId={`pal-${s.slug}`} className="m-2 mb-0 h-32 shrink-0 rounded-[11px]" />}
        <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
          <h3 className="text-lg leading-snug font-semibold tracking-[-0.01em] text-bone">
            <button type="button" lang="en" aria-haspopup="dialog" onClick={e => onOpen(s.slug, e.currentTarget)} className="text-left after:absolute after:inset-0 after:z-[1] focus-visible:outline-none">
              {s.name}
            </button>
          </h3>
          <p lang="en" className="mt-1 line-clamp-2 text-sm text-bone-2">{s.pitch}</p>
          <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-bone-3">
            <span className="truncate">{categoryLabel(s.category)}</span>
            <Badge className="shrink-0">{formatLabel(s.format)}</Badge>
            {s.needs_images && <Badge tone="think" className="ml-auto shrink-0" title="Kullanıcının makinesinde görsel üretici ister">görsel üretici</Badge>}
          </div>
        </div>
      </TiltCard>
    </li>
  );
});
