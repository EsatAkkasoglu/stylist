// Guides view: get_guide topics (live enum) + a reader with TOC, reading time, copy and heading anchors.
// Deep link: #guides/<topic>[/<section>] on mount and hashchange; selecting a topic replaces the hash.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, PanelRightOpen, RefreshCw, TriangleAlert, WifiOff } from "lucide-react";
import { connect, ui, useStore } from "../../state/store";
import { useReducedMotionPref, useToolQuery } from "../../state/hooks";
import { fmtMs, resultText } from "../../mcp/parse";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";
import { Button, CopyButton, EmptyState, SectionHeading, Skeleton } from "../../ui";
import { hue } from "../../data/tools";
import { DEFAULT_TOPIC, guideHash, parseGuideHash, readingStats, topicMeta } from "./topics";
import type { Heading } from "./GuideMarkdown";

const GuideMarkdown = lazy(() => import("./GuideMarkdown"));
const STICKY = "@2xl:sticky @2xl:top-[calc(var(--statusbar-h)+16px)] @2xl:self-start";

function ReaderSkeleton() {
  return (
    <div role="status" className="max-w-[70ch] space-y-3" aria-busy="true" aria-label="Rehber yükleniyor">
      <Skeleton className="h-9 w-4/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="mt-8 h-6 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

function Toc({ id, headings, active, onGo, hrefFor, className }: { id: string; headings: Heading[]; active: string | null; onGo: (id: string) => void; hrefFor: (id: string) => string; className?: string }) {
  return (
    <ol className={cn("relative space-y-0.5 border-l border-line", className)}>
      {headings.map(h => {
        const on = h.id === active;
        return (
          <li key={h.id} className="relative">
            {on && <motion.span layoutId={`guide-toc-mark-${id}`} transition={spring.snappy} aria-hidden className="absolute top-1 bottom-1 -left-px w-0.5 rounded-full" style={{ background: hue("guides") }} />}
            <a
              href={hrefFor(h.id)}
              aria-current={on ? "location" : undefined}
              onClick={e => { e.preventDefault(); onGo(h.id); }}
              className={cn("block py-1.5 pr-1 pl-3.5 text-sm leading-snug transition-colors", on ? "font-medium text-bone" : "text-bone-3 hover:text-bone")}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function Guides() {
  const status = useStore(s => s.status);
  const connError = useStore(s => s.connError);
  const enumRaw = useStore(s => s.tools.find(t => t.name === "get_guide")?.inputSchema.properties?.topic?.enum);
  const toolsLoaded = useStore(s => s.tools.length > 0);
  const topics = useMemo(() => (enumRaw ?? []).map(String), [enumRaw]);
  const reduced = useReducedMotionPref();

  const [initial] = useState(() => parseGuideHash(window.location.hash));
  const [topic, setTopic] = useState(initial?.topic ?? DEFAULT_TOPIC);
  const pendingSection = useRef<string | null>(initial?.section ?? null);
  const current = topics.length && !topics.includes(topic) ? (topics.includes(DEFAULT_TOPIC) ? DEFAULT_TOPIC : topics[0]!) : topic;
  const index = topics.indexOf(current);

  const q = useToolQuery("get_guide", { topic: current }, topics.length > 0);
  const rec = q.record && q.record.args.topic === current ? q.record : null;
  const md = rec?.result && !rec.result.isError ? resultText(rec.result) : "";
  const stats = useMemo(() => readingStats(md), [md]);
  const showContent = !q.loading && !!md;

  const articleRef = useRef<HTMLElement>(null);
  const chipsRef = useRef<HTMLUListElement>(null);

  // chip row (narrow layout): keep the current topic's chip in sight
  useEffect(() => {
    const ul = chipsRef.current;
    const btn = ul?.querySelector<HTMLElement>("[aria-current=page]");
    if (!ul || !btn || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: ul.scrollLeft + btn.getBoundingClientRect().left - ul.getBoundingClientRect().left - 16, behavior: reduced ? "auto" : "smooth" });
  }, [current, topics, reduced]);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string | null>(null);

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    setActive(id);
  }, [reduced]);

  useEffect(() => {
    const onHash = () => {
      const h = parseGuideHash(window.location.hash);
      if (!h) return;
      pendingSection.current = h.section;
      setTopic(h.topic);
      // same topic already on screen: no re-render will come, so scroll now
      const s = h.section;
      if (s && h.topic === current && document.getElementById(s)) { pendingSection.current = null; scrollToId(s); }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [current, scrollToId]);

  const goSection = useCallback((id: string) => {
    history.replaceState(null, "", guideHash(current, id));
    scrollToId(id);
  }, [current, scrollToId]);
  const hrefFor = useCallback((id: string) => guideHash(current, id), [current]);

  const select = (t: string) => {
    if (t === current) return;
    pendingSection.current = null;
    setTopic(t);
    history.replaceState(null, "", guideHash(t));
    const top = articleRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) articleRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  // current section: the heading inside the band near the top; scrolling up past a heading falls back to the one before
  useEffect(() => {
    if (!showContent || !headings.length) return;
    setActive(a => (a && headings.some(h => h.id === a) ? a : headings[0]!.id));
    const els = headings.map(h => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    // root = everything above a line at 12% of the viewport, so a heading flips state whenever it crosses that line,
    // however far one scroll jumps; the current section is the last heading above the line
    const above = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) { if (e.isIntersecting) above.add(e.target); else above.delete(e.target); }
      const last = els.filter(el => above.has(el)).pop();
      setActive((last ?? els[0])!.id);
    }, { rootMargin: "100000px 0px -88% 0px" });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [headings, showContent]);

  // deep-linked section: scroll once its heading exists
  useEffect(() => {
    const s = pendingSection.current;
    if (!showContent || !s || !headings.some(h => h.id === s)) return;
    pendingSection.current = null;
    requestAnimationFrame(() => scrollToId(s));
  }, [headings, showContent, scrollToId]);

  const meta = topicMeta(current);

  let body: React.ReactNode;
  if (status === "offline") {
    body = (
      <EmptyState icon={<WifiOff className="size-5" />} title="Router'a bağlı değil"
        action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={() => void connect()}>Yeniden bağlan</Button>}>
        {connError ?? "Bağlantı koptu."} Bağlantı gelince rehber aynı yerden açılır.
      </EmptyState>
    );
  } else if (toolsLoaded && !topics.length) {
    body = (
      <EmptyState icon={<BookOpen className="size-5" />} title="Bu router get_guide sunmuyor">
        tools/list yanıtında get_guide aracı ya da konu listesi yok. Bağlan görünümünden doğru uç noktayı kontrol edin.
      </EmptyState>
    );
  } else if (q.loading || !rec) {
    body = <ReaderSkeleton />;
  } else if (rec.error) {
    body = (
      <EmptyState icon={<TriangleAlert className="size-5 text-alarm" />} title="Rehber alınamadı"
        action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={q.reload}>Tekrar dene</Button>}>
        <span className="font-mono text-xs break-words text-bone-2">{rec.error}</span>
      </EmptyState>
    );
  } else if (rec.result?.isError) {
    body = (
      <EmptyState icon={<TriangleAlert className="size-5 text-alarm" />} title="Router bu rehberi vermedi"
        action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={q.reload}>Tekrar dene</Button>}>
        <span className="block rounded-lg border border-alarm/25 bg-alarm/5 px-3 py-2 text-left font-mono text-xs break-words whitespace-pre-wrap text-bone">{resultText(rec.result) || "Hata metni boş."}</span>
      </EmptyState>
    );
  } else if (!md) {
    body = (
      <EmptyState icon={<BookOpen className="size-5" />} title="Rehber boş geldi"
        action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={q.reload}>Yeniden iste</Button>}>
        get_guide bu konu için metin döndürmedi. Başka bir konu seçin ya da yeniden isteyin.
      </EmptyState>
    );
  } else {
    body = (
      <Suspense fallback={<ReaderSkeleton />}>
        {/* guides/*.md are written in English */}
        <div className="max-w-[70ch]" lang="en">
          <GuideMarkdown hrefFor={hrefFor} onAnchor={goSection} onHeadings={setHeadings}>{md}</GuideMarkdown>
        </div>
      </Suspense>
    );
  }

  const prev = index > 0 ? topics[index - 1] : undefined;
  const next = index >= 0 && index < topics.length - 1 ? topics[index + 1] : undefined;

  return (
    <div className="@container">
      <SectionHeading title="Üretim rehberleri">
        Kullanıcının Claude'u film üretirken bu kurallara uyar. Bir konu seçin ve okuyun.
      </SectionHeading>

      <div className="grid gap-8 @2xl:grid-cols-[200px_minmax(0,1fr)] @2xl:gap-12 @5xl:gap-16">
        <aside className={cn("min-w-0", STICKY, "@2xl:max-h-[calc(100dvh-var(--statusbar-h)-32px)] @2xl:overflow-y-auto scroll-thin")}>
          <nav aria-label="Rehber konuları">
            {topics.length ? (
              <ul ref={chipsRef} className="no-scrollbar flex gap-1.5 overflow-x-auto pr-8 [mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)] @2xl:flex-col @2xl:gap-0.5 @2xl:overflow-visible @2xl:pr-0 @2xl:[mask-image:none]">
                {topics.map(t => {
                  const on = t === current;
                  return (
                    <li key={t} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => select(t)}
                        aria-current={on ? "page" : undefined}
                        className={cn(
                          "relative flex h-9 items-center rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors @2xl:h-auto @2xl:w-full @2xl:rounded-lg @2xl:border-transparent @2xl:px-3 @2xl:py-2 @2xl:text-left",
                          on ? "border-transparent font-medium text-bone" : "border-line text-bone-2 hover:text-bone @2xl:hover:bg-ink-2",
                        )}
                      >
                        {on && <motion.span layoutId="guide-topic" transition={spring.snappy} aria-hidden className="absolute inset-0 rounded-[inherit]" style={{ background: `color-mix(in oklab, ${hue("guides")} 12%, transparent)` }} />}
                        <span className="relative min-w-0 @2xl:flex-1 @2xl:truncate">{topicMeta(t).tr}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex gap-1.5 @2xl:flex-col" aria-hidden>
                {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-9 w-28 shrink-0 @2xl:w-full" />)}
              </div>
            )}
          </nav>

          {showContent && headings.length > 1 && (
            <nav aria-label="Bu rehberde" className="mt-10 hidden @2xl:block">
              <div className="label mb-3 pl-3.5">Bu rehberde</div>
              <Toc id="side" headings={headings} active={active} onGo={goSection} hrefFor={hrefFor} />
            </nav>
          )}
        </aside>

        <article ref={articleRef} aria-labelledby="guide-title" className="min-w-0 scroll-mt-[calc(var(--statusbar-h)+16px)]">
          <header className="mb-10 max-w-[70ch]">
            <h3 id="guide-title" className="text-2xl leading-tight font-bold tracking-[-0.02em] text-balance text-bone">{meta.tr}</h3>
            {meta.blurb && <p className="mt-4 text-base leading-relaxed text-pretty text-bone-2 sm:text-[17px]">{meta.blurb}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              {showContent ? (
                <dl className="flex flex-wrap items-center gap-x-2 text-sm text-bone-3 tabular-nums [&>div]:flex [&>div+div]:before:mr-2 [&>div+div]:before:content-['·']">
                  <div><dt className="sr-only">Okuma süresi</dt><dd>≈ {stats.minutes} dk okuma</dd></div>
                  <div><dt className="sr-only">Kelime</dt><dd>{stats.words.toLocaleString("tr-TR")} kelime</dd></div>
                  <div><dt className="sr-only">Bölüm</dt><dd>{headings.length} bölüm</dd></div>
                </dl>
              ) : (
                <Skeleton className="h-4 w-56" />
              )}
              {showContent && rec && (
                <div className="flex items-center gap-1 sm:ml-auto">
                  <CopyButton text={md} label="Markdown'ı kopyala" />
                  <Button size="sm" variant="ghost" icon={<PanelRightOpen className="size-3.5" />} onClick={() => ui.selectCall(rec.id)}>Çağrıyı incele</Button>
                  {rec.ms !== undefined && <span className="pl-1 font-mono text-xs text-bone-3 tabular-nums">{fmtMs(rec.ms)}</span>}
                </div>
              )}
            </div>
          </header>

          {showContent && headings.length > 1 && (
            <details className="mb-10 max-w-[70ch] rounded-xl bg-ink-2 px-4 py-3 @2xl:hidden">
              <summary className="cursor-pointer text-sm font-medium text-bone marker:text-bone-3">Bu rehberde · {headings.length} bölüm</summary>
              <Toc id="inline" headings={headings} active={active} onGo={goSection} hrefFor={hrefFor} className="mt-3" />
            </details>
          )}

          <div aria-busy={q.loading}>{body}</div>

          {showContent && (prev || next) && (
            <nav aria-label="Diğer rehberler" className="mt-16 grid max-w-[70ch] gap-4 sm:grid-cols-2">
              {prev ? (
                <button type="button" onClick={() => select(prev)} className="flex flex-col items-start gap-1 rounded-xl bg-ink-2 px-5 py-4 text-left transition-colors hover:bg-ink-3">
                  <span className="flex items-center gap-1.5 text-sm text-bone-3"><ArrowLeft className="size-3.5" aria-hidden />Önceki</span>
                  <span className="text-base font-semibold tracking-[-0.01em] text-bone">{topicMeta(prev).tr}</span>
                </button>
              ) : <span className="hidden sm:block" />}
              {next && (
                <button type="button" onClick={() => select(next)} className="flex flex-col items-end gap-1 rounded-xl bg-ink-2 px-5 py-4 text-right transition-colors hover:bg-ink-3">
                  <span className="flex items-center gap-1.5 text-sm text-bone-3">Sonraki<ArrowRight className="size-3.5" aria-hidden /></span>
                  <span className="text-base font-semibold tracking-[-0.01em] text-bone">{topicMeta(next).tr}</span>
                </button>
              )}
            </nav>
          )}
        </article>
      </div>
    </div>
  );
}
