// Markdown reader for STYLE.md, guides, briefs and edit plans (GFM tables). Lazy-loaded by callers.
// headingOffset shifts heading levels when the content sits under a container title (a dialog's h2 -> STYLE.md "#"
// becomes h3), keeping a valid outline; the visual size stays the original level's (.md-h1..3 in tokens.css).
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { createElement } from "react";
import { cn } from "../lib/cn";

const SAFE_HREF = /^(https?:|mailto:|#|\/)/i;

function headings(offset: number): Components {
  const out: Components = {};
  for (const n of [1, 2, 3, 4, 5, 6] as const) {
    out[`h${n}`] = ({ children, node: _n, ...rest }) => createElement(`h${Math.min(6, n + offset)}`, { ...rest, className: `md-h${n}` }, children);
  }
  return out;
}

export default function Markdown({ children, className, lang, headingOffset = 0 }: { children: string; className?: string; lang?: string; headingOffset?: number }) {
  return (
    <div className={cn("prose-stylist", className)} lang={lang}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          ...(headingOffset ? headings(headingOffset) : {}),
          // only web, mail and in-page links; anything else (javascript:, data:) renders as plain text
          a: ({ href, children: c }) => (href && SAFE_HREF.test(href) ? <a href={href} target={href.startsWith("#") ? undefined : "_blank"} rel="noreferrer noopener">{c}</a> : <span>{c}</span>),
        }}
      >
        {children.replace(/<!--[\s\S]*?-->/g, "")}
      </ReactMarkdown>
    </div>
  );
}
