// Workspace navigation. One list restyled by breakpoint: a sticky vertical rail on lg+, a sticky horizontal tab bar
// below lg (one DOM tree, so the layoutId indicator is never duplicated). Roving focus with the arrow keys.
import { useEffect, useRef, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { AudioWaveform, BookOpen, Boxes, Clapperboard, LayoutGrid, Palette, Plug, type LucideIcon } from "lucide-react";
import { ui, useStore, type ViewId } from "../../state/store";
import { VIEWS, hue } from "../../data/tools";
import { spring } from "../../lib/motion";
import { cn } from "../../lib/cn";

const ICONS: Record<ViewId, LucideIcon> = {
  overview: LayoutGrid, styles: Palette, plan: Clapperboard, sound: AudioWaveform, guides: BookOpen, kit: Boxes, connect: Plug,
};

export default function Rail() {
  const view = useStore(s => s.view);
  const running = useStore(s => s.calls.filter(c => c.status === "running").length);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLUListElement>(null);

  // keep the active tab visible in the horizontal bar (scrollLeft only, so the page never jumps)
  useEffect(() => {
    const ul = listRef.current, btn = refs.current[VIEWS.findIndex(v => v.id === view)];
    if (!ul || !btn || ul.scrollWidth <= ul.clientWidth) return;
    const li = btn.parentElement as HTMLElement;
    ul.scrollLeft = li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2;
  }, [view]);

  const go = (id: ViewId) => ui.setView(id);   // App reveals the workspace after the view commits

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = VIEWS.length;
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    refs.current[(next + n) % n]?.focus();
  };

  return (
    <nav
      aria-label="Çalışma alanı görünümleri"
      className="sticky top-[var(--statusbar-h)] z-30 min-w-0 -mx-[var(--gutter)] border-b border-line bg-ink-0/90 backdrop-blur-md lg:top-[calc(var(--statusbar-h)+48px)] lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:backdrop-blur-none"
    >
      <ul ref={listRef} className={cn(
        "no-scrollbar relative flex gap-1 overflow-x-auto px-[var(--gutter)] py-1.5 lg:flex-col",
        // the gutter is the fade: tabs rest fully visible, scrolled ones dissolve at the screen edge (as the Styles chips)
        "max-lg:[mask-image:linear-gradient(90deg,transparent,#000_var(--gutter),#000_calc(100%-var(--gutter)),transparent)]",
        "lg:gap-0.5 lg:overflow-visible lg:px-0 lg:py-0",
      )}>
        {VIEWS.map((v, i) => {
          const Icon = ICONS[v.id];
          const on = v.id === view;
          return (
            <li key={v.id} className="shrink-0">
              <button
                ref={el => { refs.current[i] = el; }}
                onClick={() => go(v.id)}
                onKeyDown={e => onKey(e, i)}
                tabIndex={on ? 0 : -1}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "group relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors",
                  on ? "text-bone" : "text-bone-2 hover:bg-ink-1 hover:text-bone",
                )}
              >
                {on && (
                  <motion.span layoutId="rail-active" transition={spring.snappy} className="absolute inset-0 rounded-xl border border-line bg-ink-1 shadow-lift" />
                )}
                <Icon aria-hidden style={on ? { color: hue(v.id) } : undefined} className={cn("relative size-[18px] shrink-0 transition-colors", !on && "text-bone-3 group-hover:text-bone-2")} />
                <span className="relative flex min-w-0 flex-col">
                  <span className={cn("flex items-center gap-2 whitespace-nowrap", on ? "font-semibold" : "font-medium")}>
                    {v.tr}
                    {v.id === "overview" && running > 0 && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-think/15 px-1 font-mono text-[10px] text-think" aria-label={`${running} çağrı çalışıyor`}>
                        {running}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
