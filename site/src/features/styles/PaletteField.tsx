// A style's real palette as flat colour bands: the dominant colour twice as wide, the rest in STYLE.md order.
// Styles whose STYLE.md has no hex codes get a tonal ramp of their category tint, labelled as such (not a real palette).
import { motion } from "motion/react";
import { paletteOf } from "../../data/palettes";
import { cn } from "../../lib/cn";

/** dominant colour first, then the rest in STYLE.md order */
export function bands(slug: string, category_en: string) {
  const p = paletteOf(slug, category_en);
  const i = Math.max(0, p.colors.indexOf(p.tint));
  const ordered = p.colors.length ? [p.colors[i]!, ...p.colors.filter((_, k) => k !== i)] : [];
  return { ...p, ordered };
}

export function PaletteField({ slug, category_en, layoutId, className }: {
  slug: string; category_en: string; layoutId?: string; className?: string;
}) {
  const { ordered, tint } = bands(slug, category_en);
  return (
    <motion.div layoutId={layoutId} className={cn("relative isolate flex overflow-hidden", className)} aria-hidden>
      {ordered.length
        ? ordered.map((c, k) => <span key={k} className="h-full" style={{ background: c, flex: k === 0 ? 2 : 1 }} />)
        : <>
            {[72, 100, 55, 28].map((pct, k) => (
              <span key={k} className="h-full" style={{ flex: k === 1 ? 2 : 1, background: pct === 100 ? tint : `color-mix(in oklab, ${tint} ${pct}%, ${k === 0 ? "#1a1714" : "#fffdf8"})` }} />
            ))}
            <span className="absolute bottom-2 left-2 rounded-md bg-ink-1/85 px-1.5 py-0.5 text-[10px] font-medium text-bone-2">kategori tonu</span>
          </>}
      {/* hairline so near-white palettes still read as a field on the white card */}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-line ring-inset" />
    </motion.div>
  );
}
