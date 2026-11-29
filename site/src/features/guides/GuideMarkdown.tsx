// Guide reader body (lazy-loaded): the same GFM rendering as ui/Markdown, plus ids and anchor links on ## / ### headings,
// which ui/Markdown has no hook for. Reports its ## headings to the caller for the table of contents.
// The reader's title is an h3, so ## renders as h4 and ### as h5 (same look as prose h2/h3), keeping the outline in order.
import { useEffect, useMemo, useRef, type ComponentProps } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link2 } from "lucide-react";
import { slugify } from "./topics";

export interface Heading { id: string; text: string }

interface HNode { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HNode[] }
const textOf = (n: HNode): string => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(textOf).join(""));

/** rehype plugin: id (unique, Turkish-safe slug) + data-title on h2/h3 */
function rehypeHeadingIds() {
  return (tree: HNode) => {
    const seen = new Map<string, number>();
    const walk = (n: HNode) => {
      if (n.type === "element" && (n.tagName === "h2" || n.tagName === "h3")) {
        const title = textOf(n).trim();
        const base = slugify(title) || "bolum";
        const k = seen.get(base) ?? 0;
        seen.set(base, k + 1);
        n.properties = { ...n.properties, id: k ? `${base}-${k + 1}` : base, dataTitle: title };
      }
      n.children?.forEach(walk);
    };
    walk(tree);
  };
}

export default function GuideMarkdown({ children, hrefFor, onAnchor, onHeadings }: {
  children: string;
  hrefFor: (id: string) => string;
  onAnchor: (id: string) => void;
  onHeadings: (h: Heading[]) => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  const components = useMemo<Components>(() => {
    const heading = (Tag: "h4" | "h5", look: string) => function H(props: ComponentProps<"h2">) {
      const { id, children: c } = props;
      const title = String((props as Record<string, unknown>)["data-title"] ?? "");
      return (
        <Tag id={id} data-title={title} className={`group relative scroll-mt-20 font-semibold text-bone outline-none ${look}`}>
          {c}
          {id && (
            <a
              href={hrefFor(id)}
              aria-label={`Bu bölümün bağlantısı: ${title}`}
              onClick={e => { e.preventDefault(); onAnchor(id); }}
              className="ml-2 inline-flex translate-y-[1px] align-middle text-bone-3 no-underline opacity-0 transition-opacity group-hover:opacity-100 hover:text-signal-ink focus-visible:opacity-100"
            >
              <Link2 className="size-4" aria-hidden />
            </a>
          )}
        </Tag>
      );
    };
    return {
      h1: () => null,   // the reader header shows the guide's title
      h2: heading("h4", "mt-12 mb-3 text-xl/tight font-bold tracking-[-0.015em]"),
      h3: heading("h5", "mt-8 mb-2 text-[17px]/snug tracking-[-0.01em]"),
      a: ({ href, children: c }) => <a href={href} target="_blank" rel="noreferrer noopener">{c}</a>,
    };
  }, [hrefFor, onAnchor]);

  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>("h4[id]") ?? [];
    onHeadings([...els].map(el => ({ id: el.id, text: el.dataset.title || el.textContent || "" })));
  }, [children, onHeadings]);

  return (
    <div ref={root} className="prose-stylist [overflow-wrap:anywhere] [&_code]:[font-variant-ligatures:none] [&_table]:[overflow-wrap:normal]">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHeadingIds]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
