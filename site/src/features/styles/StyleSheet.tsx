// Style detail: a side sheet (full screen on phones) that reads get_style for one slug and shows its palette,
// metadata, sample film, production layer and the full STYLE.md. Portaled to <body>: the view wrapper's perspective would otherwise
// become the containing block for position: fixed.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useIsPresent } from "motion/react";
import { AlertTriangle, ArrowRight, Check, ChevronRight, ImageOff, Play, RotateCcw, Unplug, X } from "lucide-react";
import { previewOf, type Preview } from "./preview";
import { Badge, Button, CopyButton, EmptyState, Skeleton } from "../../ui";
import { useToolQuery } from "../../state/hooks";
import { connect, useStore } from "../../state/store";
import { useModalFocus } from "../inspector/dialog";
import { parseStyleDoc, resultText } from "../../mcp/parse";
import type { StyleSummary } from "../../mcp/types";
import { copyText } from "../../lib/clipboard";
import { spring } from "../../lib/motion";
import { bands, PaletteField } from "./PaletteField";
import { inkOn, threeDLabel } from "./catalog";
import { categoryLabel, formatLabel } from "../../data/categories";

const Markdown = lazy(() => import("../../ui/Markdown"));

// style.json is untyped JSON: narrow each field before showing it
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : undefined);

export function StyleSheet({ slug, summary, shared, onClose, onBrief, onFilm }: {
  slug: string; summary?: StyleSummary; shared: boolean; onClose: () => void; onBrief: (slug: string) => void;
  onFilm: (p: Preview, name: string) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = `style-title-${slug}`;

  // focus trap + Escape on the shared modal stack (a palette opened on top gets Escape first); released as the exit starts
  useModalFocus(panel, useIsPresent(), onClose);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <motion.div
        className="absolute inset-0 bg-[rgb(56_42_28/0.3)] backdrop-blur-[2px]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog" aria-modal="true" aria-labelledby={titleId}
        initial={{ opacity: 0, x: shared ? 0 : 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: shared ? 0 : 40 }} transition={spring.soft}
        className="absolute inset-0 flex flex-col bg-ink-1 sm:inset-y-3 sm:right-3 sm:left-auto sm:w-[min(780px,calc(100vw-24px))] sm:rounded-[18px] sm:border sm:border-line-strong sm:shadow-[0_40px_80px_-24px_rgb(56_42_28/0.35)]"
      >
        {/* the palette header does not scroll: a scrolling parent would clip its shared-element flight from the card */}
        <div className="relative shrink-0">
          <PaletteField key={slug} slug={slug} layoutId={shared ? `pal-${slug}` : undefined} className="h-24 sm:h-32 sm:rounded-t-[17px]" />
          <button data-autofocus type="button" aria-label="Kapat (Esc)" title="Kapat (Esc)" onClick={onClose}
            className="glass absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full text-bone transition-colors hover:bg-ink-3">
            <X className="size-4" />
          </button>
        </div>
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <Detail key={slug} slug={slug} summary={summary} titleId={titleId} onBrief={onBrief} onFilm={onFilm} />
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

function Detail({ slug, summary, titleId, onBrief, onFilm }: {
  slug: string; summary?: StyleSummary; titleId: string; onBrief: (slug: string) => void; onFilm: (p: Preview, name: string) => void;
}) {
  const film = previewOf(slug);
  const { record, loading, reload } = useToolQuery("get_style", { style: slug });
  const offline = useStore(s => s.status === "offline");
  const doc = useMemo(() => (record?.result && !record.result.isError ? parseStyleDoc(record.result) : null), [record]);
  const meta = doc?.meta ?? null;
  const st = obj(meta?.stylist);
  const name = str(meta?.name) ?? summary?.name ?? slug;
  const category = str(meta?.category) ?? summary?.category;
  const format = str(meta?.format) ?? summary?.format;
  const pitch = str(meta?.pitch) ?? summary?.pitch;
  const threeD = str(st?.three_d) ?? summary?.three_d;
  const needsImages = !!doc?.note || meta?.needs_images === true || summary?.needs_images;
  const unknown = !summary && !!record?.result?.isError;   // e.g. a stale #styles/<slug> link

  return (
    <div className="px-5 pt-6 pb-12 sm:px-9 sm:pt-8">
      {category && <div className="label">{categoryLabel(category)}</div>}
      <h2 id={titleId} lang="en" className="mt-2 text-[clamp(1.875rem,5vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.025em] text-balance text-bone">{name}</h2>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] text-bone-2">
        <code className="rounded-md bg-ink-2 px-1.5 py-0.5 font-mono text-xs text-bone-2">{slug}</code>
        {format && <Badge>{formatLabel(format)}</Badge>}
        {threeD && <Badge>{threeDLabel(threeD)}</Badge>}
        {needsImages && <Badge tone="think">görsel üretici</Badge>}
      </div>
      {pitch && <p lang="en" className="mt-5 max-w-[62ch] text-base leading-relaxed text-pretty text-bone-2">{pitch}</p>}

      {!unknown && <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button variant="primary" magnetic onClick={() => onBrief(slug)} icon={<ArrowRight className="size-4" />}>Bu stille brif oluştur</Button>
        {film && <Button onClick={() => onFilm(film, name)} icon={<Play className="size-4 fill-current" />}>Örnek filmi izle</Button>}
        {doc?.markdown && <CopyButton text={doc.markdown} label="STYLE.md'yi kopyala" />}
      </div>}

      {needsImages && (
        <div className="mt-8 flex gap-3 rounded-xl bg-think/[0.07] p-4 text-sm leading-relaxed text-bone-2">
          <ImageOff className="mt-0.5 size-4 shrink-0 text-think" aria-hidden />
          <div className="min-w-0">
            <p><strong className="font-semibold text-bone">Görsel üretici gerekir.</strong> Bu stil kullanıcının makinesinde bir görsel üretici ister; brif önce bunu kontrol ettirir, yoksa başka stil önerir.</p>
            {doc?.note && (
              <details className="group mt-2">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-[13px] text-bone-3 select-none hover:text-bone [&::-webkit-details-marker]:hidden">
                  <ChevronRight aria-hidden className="size-3.5 transition-transform group-open:rotate-90" />Özgün not (İngilizce)
                </summary>
                <p lang="en" className="mt-1.5 text-[13px] text-bone-2">{doc.note}</p>
              </details>
            )}
          </div>
        </div>
      )}

      {!unknown && <Swatches slug={slug} />}

      {offline && !record ? (
        <EmptyState className="mt-8 rounded-xl border border-line" icon={<Unplug className="size-5" />} title="Yönlendiriciye bağlı değil"
          action={<Button size="sm" onClick={() => connect("live")} icon={<RotateCcw className="size-3.5" />}>Yeniden bağlan</Button>}>
          Stilin kuralları get_style aracından gelir; bağlantı kurulunca burada görünür.
        </EmptyState>
      ) : record?.error ? (
        <EmptyState className="mt-8 rounded-xl border border-line" icon={<Unplug className="size-5" />} title="get_style yanıt vermedi"
          action={<Button size="sm" onClick={reload} icon={<RotateCcw className="size-3.5" />}>Tekrar dene</Button>}>
          <span className="font-mono text-xs">{record.error}</span>
        </EmptyState>
      ) : record?.result?.isError ? (
        <div role="alert" className="mt-8 rounded-xl border border-alarm/30 bg-alarm/[0.06] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-alarm"><AlertTriangle className="size-4" aria-hidden />Araç hata döndürdü</div>
          <pre className="mt-2 font-mono text-xs leading-relaxed whitespace-pre-wrap text-bone-2">{resultText(record.result)}</pre>
          <Button size="sm" className="mt-3" onClick={reload} icon={<RotateCcw className="size-3.5" />}>Tekrar dene</Button>
        </div>
      ) : loading || !doc ? (
        <div role="status" className="mt-8 space-y-3" aria-busy="true" aria-label="Stil kuralları yükleniyor">
          <Skeleton className="h-5 w-40" /><Skeleton className="h-24" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-5/6" />
        </div>
      ) : (
        <>
          {meta && <MetaBlock meta={meta} st={st} />}
          <section className="mt-12" aria-labelledby={`${titleId}-md`}>
            <SubHead id={`${titleId}-md`}>STYLE.md</SubHead>
            <Suspense fallback={<div className="space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4" /><Skeleton className="h-4 w-5/6" /></div>}>
              <Markdown className="mt-2" lang="en" headingOffset={3}>{doc.markdown.replace(/<!--[\s\S]*?-->\s*/g, "")}</Markdown>
            </Suspense>
          </section>
        </>
      )}
    </div>
  );
}

function SubHead({ id, children }: { id?: string; children: ReactNode }) {
  return <h3 id={id} className="mb-4 text-lg font-semibold tracking-[-0.01em] text-bone">{children}</h3>;
}

/** closed by default: reference detail that only some readers need */
function Fold({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="group mt-10">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-lg font-semibold tracking-[-0.01em] text-bone select-none hover:text-signal-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 shrink-0 text-bone-3 transition-transform group-open:rotate-90" />
        {title}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function Swatches({ slug }: { slug: string }) {
  const { ordered } = bands(slug);
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (hex: string) => { if (await copyText(hex)) { setCopied(hex); setTimeout(() => setCopied(c => (c === hex ? null : c)), 1400); } };
  return (
    <section className="mt-10">
      <SubHead>Palet</SubHead>
      {ordered.length ? (
        <ul className="grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-6">
          {ordered.map(hex => (
            <li key={hex}>
              <button type="button" onClick={() => copy(hex)} aria-label={`${hex} kopyala`} title="Kopyala"
                className="group w-full rounded-xl text-left">
                <span className="relative block h-16 rounded-xl ring-1 ring-line ring-inset transition-transform duration-150 group-hover:-translate-y-0.5" style={{ background: hex }}>
                  {copied === hex && <Check className="absolute inset-0 m-auto size-4" style={{ color: inkOn(hex) }} aria-hidden />}
                </span>
                <span className="mt-1.5 block px-0.5 font-mono text-xs text-bone-2 group-hover:text-bone">{copied === hex ? "kopyalandı" : hex}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="max-w-[62ch] text-[15px] leading-relaxed text-bone-2">Bu stilin paleti sitenin derlemesinde yok; renkler aşağıdaki STYLE.md'nin 3. bölümünde.</p>
      )}
      <p className="sr-only" aria-live="polite">{copied ? `${copied} kopyalandı` : ""}</p>
    </section>
  );
}

function MetaBlock({ meta, st }: { meta: Record<string, unknown>; st?: Record<string, unknown> }) {
  const motionCfg = obj(st?.motion);
  const frames = Array.isArray(motionCfg?.move_frames) ? motionCfg.move_frames.filter(n => typeof n === "number") : [];
  const score = obj(st?.score);
  const band = Object.entries(obj(score?.band) ?? {}).filter((e): e is [string, string] => !!str(e[1]));
  const sfx = Array.isArray(st?.sfx_families) ? st.sfx_families.map(obj).filter((x): x is Record<string, unknown> => !!x) : [];
  const motionBits = [str(motionCfg?.rig) && `rig: ${str(motionCfg?.rig)}`, str(motionCfg?.ease) && `ease: ${str(motionCfg?.ease)}`, str(motionCfg?.reveal) && `reveal: ${str(motionCfg?.reveal)}`, frames.length === 2 && `${frames[0]}–${frames[1]} kare`, motionCfg?.mblur === true && "motion blur"].filter(Boolean) as string[];
  const rows: [string, ReactNode][] = [];
  if (motionBits.length) rows.push(["Hareket", <span className="flex flex-wrap gap-1">{motionBits.map(b => <Badge key={b}>{b}</Badge>)}</span>]);
  if (str(motionCfg?.cuts)) rows.push(["Kurgu", <span lang="en">{str(motionCfg?.cuts)}</span>]);
  if (str(st?.three_d)) rows.push(["3D modu", threeDLabel(str(st?.three_d)!)]);
  if (str(score?.genre)) rows.push(["Müzik", score?.genre === "none" ? "Bu stilin müziği yok" : (
    <div className="flex flex-col gap-1.5">
      <span className="flex flex-wrap items-baseline gap-x-2">
        <code className="font-mono text-bone">{str(score?.genre)}</code>
        {str(score?.space) && <span className="text-[13px] text-bone-3">mekân: {str(score?.space)}</span>}
        {score?.engine === "synth" && <Badge>synth</Badge>}
      </span>
      {band.length > 0 && <span className="flex flex-wrap gap-1">{band.map(([role, voice]) => <Badge key={role} className="font-mono">{role}: {voice}</Badge>)}</span>}
    </div>
  )]);
  if (strs(st?.aspects).length) rows.push(["Oranlar", <span className="font-mono">{strs(st?.aspects).join(" · ")}</span>]);
  if (sfx.length) rows.push(["SFX aileleri", (
    <ul className="flex flex-col gap-1">
      {sfx.map((f, i) => <li key={i} className="flex flex-wrap items-baseline gap-2"><code className="font-mono text-xs text-bone">{str(f.role)}</code>{str(f.query) && <span className="text-[13px] text-bone-3">“{str(f.query)}”</span>}</li>)}
    </ul>
  )]);
  if (str(st?.notes)) rows.push(["Notlar", <span lang="en">{str(st?.notes)}</span>]);
  const film = obj(meta.film);
  const uses = strs(meta.uses);
  return (
    <>
      {(str(film?.title) || str(film?.logline)) && (
        <section className="mt-10">
          <SubHead>Örnek film</SubHead>
          {str(film?.title) && <p lang="en" className="text-base leading-snug font-semibold text-bone">{str(film?.title)}</p>}
          {str(film?.logline) && <p lang="en" className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-bone-2">{str(film?.logline)}</p>}
          {uses.length > 0 && <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Kullanım alanları">{uses.map(u => <li key={u}><Badge lang="en">{u}</Badge></li>)}</ul>}
        </section>
      )}
      {rows.length > 0 && (
        <Fold title="Üretim katmanı">
          <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-[140px_minmax(0,1fr)]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="pt-3 text-sm text-bone-3 sm:border-t sm:border-line sm:py-3">{k}</dt>
                <dd className="border-b border-line pb-3 text-sm text-bone-2 sm:border-t sm:border-b-0 sm:py-3">{v}</dd>
              </div>
            ))}
          </dl>
        </Fold>
      )}
    </>
  );
}
