// Searchable style combobox over list_styles (ARIA combobox + listbox). Falls back to a plain slug input when the
// catalogue can't be read, so both tools stay usable.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronsUpDown, RotateCcw, Search } from "lucide-react";
import { IconButton, Skeleton, TextInput } from "../../ui";
import { useToolQuery } from "../../state/hooks";
import { parseStyles, resultText } from "../../mcp/parse";
import { spring } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { Swatch } from "./parts";
import { categoryLabel, formatLabel } from "../../data/categories";
import { fold } from "../styles/catalog";

const low = fold;

export default function StylePicker({ value, onChange }: { value: string; onChange: (slug: string) => void }) {
  const q = useToolQuery("list_styles");
  const styles = useMemo(() => parseStyles(q.record?.result), [q.record]);
  const failed = !!q.record && (q.record.status === "error" || styles.length === 0);
  const current = styles.find(s => s.slug === value);

  const uid = useId();
  const triggerId = `${uid}-trigger`, listId = `${uid}-list`, labelId = `${uid}-label`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const f = low(query.trim());
    if (!f) return styles;
    return styles.filter(s => [s.slug, s.name, s.category, categoryLabel(s.category)].some(x => low(x).includes(f)));
  }, [styles, query]);

  const openList = () => {
    setQuery("");
    setActive(Math.max(0, styles.findIndex(s => s.slug === value)));
    setOpen(true);
  };
  const close = (refocus: boolean) => { setOpen(false); if (refocus) triggerRef.current?.focus(); };
  const choose = (slug: string) => { onChange(slug); close(true); };

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const activeSlug = filtered[active]?.slug;
  useEffect(() => {
    if (open && activeSlug) document.getElementById(`${listId}-${activeSlug}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeSlug, listId]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => Math.min(filtered.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(Math.max(0, filtered.length - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (activeSlug) choose(activeSlug); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "Tab") setOpen(false);
  };

  if (failed) {
    const msg = q.record?.error ?? (resultText(q.record?.result).trim() || "Stil listesi boş geldi.");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={triggerId} className="text-[13px] font-medium text-bone">Stil <span className="font-normal text-bone-3">(slug veya ad)</span></label>
        <div className="flex gap-2">
          <TextInput id={triggerId} value={value} onChange={e => onChange(e.target.value)} placeholder="blueprint" aria-describedby={`${uid}-err`} spellCheck={false} />
          <IconButton type="button" label="Stil listesini yeniden yükle" onClick={q.reload} className="size-10 shrink-0 border border-line-strong"><RotateCcw className="size-4" /></IconButton>
        </div>
        <p id={`${uid}-err`} className="text-xs leading-relaxed text-alarm">list_styles okunamadı: {msg}. Slug'ı elle yazabilirsiniz.</p>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative flex flex-col gap-1.5">
      <span id={labelId} className="text-[13px] font-medium text-bone">Stil</span>
      {q.loading && !styles.length ? (
        <Skeleton className="h-11 w-full rounded-[10px]" />
      ) : (
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${labelId} ${triggerId}`}
          onClick={() => (open ? close(false) : openList())}
          onKeyDown={e => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); openList(); } }}
          className={cn("flex h-11 w-full items-center gap-2.5 rounded-[10px] border bg-ink-2 px-3 text-left transition-colors hover:border-bone-3/50",
            open ? "border-signal ring-2 ring-signal/25" : "border-line-strong")}
        >
          <Swatch slug={value} />
          <span className="min-w-0 flex-1 truncate text-sm">
            {current ? <><span lang="en" className="text-bone">{current.name}</span><span className="text-bone-3"> · {categoryLabel(current.category)}</span></>
              : <span className="font-mono text-bone">{value || "stil seçin"}</span>}
          </span>
          {current && <code className="hidden shrink-0 font-mono text-[11px] text-bone-3 sm:inline">{current.slug}</code>}
          <ChevronsUpDown className="size-4 shrink-0 text-bone-3" aria-hidden />
        </button>
      )}
      {!current && value && styles.length > 0 && (
        <p className="text-xs text-think">“{value}” katalogda yok; sunucu adı tanımazsa hata döndürür.</p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={spring.snappy}
            className="glass absolute top-full right-0 left-0 z-40 mt-2 origin-top overflow-hidden rounded-xl shadow-[0_24px_48px_-16px_rgb(56_42_28/0.25)]"
          >
            <div className="flex items-center gap-2 border-b border-line px-3">
              <Search className="size-4 shrink-0 text-bone-3" aria-hidden />
              <input
                autoFocus
                role="combobox"
                aria-label="Stil ara"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={activeSlug ? `${listId}-${activeSlug}` : undefined}
                value={query}
                onChange={e => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKey}
                placeholder="Ad, slug veya kategori…"
                spellCheck={false}
                style={{ outline: "none" }}
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-bone placeholder:text-bone-3 focus:outline-none focus-visible:outline-none"
              />
              <span className="shrink-0 font-mono text-[11px] text-bone-3" aria-live="polite">{filtered.length}/{styles.length}</span>
            </div>
            <ul id={listId} role="listbox" aria-labelledby={labelId} className="scroll-thin max-h-[min(20rem,55vh)] overflow-y-auto p-1">
              {filtered.map((s, i) => {
                const sel = s.slug === value;
                return (
                  <li
                    key={s.slug}
                    id={`${listId}-${s.slug}`}
                    role="option"
                    aria-selected={sel}
                    onPointerMove={() => setActive(i)}
                    onClick={() => choose(s.slug)}
                    className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2", i === active ? "bg-ink-3" : "")}
                  >
                    <Swatch slug={s.slug} />
                    <span className="min-w-0 flex-1">
                      <span lang="en" className="block truncate text-sm text-bone">{s.name}</span>
                      <span className="block truncate text-xs text-bone-3">{categoryLabel(s.category)} · {formatLabel(s.format)}</span>
                    </span>
                    {sel && <span className="shrink-0 text-xs font-medium text-signal-ink">seçili</span>}
                  </li>
                );
              })}
              {!filtered.length && (
                <li role="presentation" className="px-3 py-6 text-center text-[13px] text-bone-2">
                  “{query}” ile eşleşen stil yok. Daha kısa bir kelime deneyin.
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
