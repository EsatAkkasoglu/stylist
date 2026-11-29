// Read-only code viewer: line numbers, mono 13px, syntax tint from highlight.ts as React elements, horizontal
// scroll inside the viewer only.
import { memo, useMemo } from "react";
import { langOf, tokenize, toLines, type TokenKind } from "./highlight";

// light theme: every tint is 4.5:1+ on ink-0 (the viewer) and on ink-3, the darkest a hovered line gets
const TINT: Record<TokenKind, string> = {
  plain: "",
  com: "text-bone-3",
  str: "text-[#0b6b32]",
  kw: "text-[#5b2fd6]",
  num: "text-[#1a4fd6]",
};

export const CodeView = memo(function CodeView({ path, source }: { path: string; source: string }) {
  const lines = useMemo(() => {
    const l = toLines(tokenize(source, langOf(path)));
    if (l.length > 1 && l[l.length - 1]!.length === 0) l.pop();   // trailing newline is not a line
    return l;
  }, [path, source]);
  const gutter = `${String(lines.length).length + 2}ch`;
  return (
    <div
      role="region"
      aria-label={`${path} kaynak kodu`}
      tabIndex={0}
      className="scroll-thin max-h-[min(72vh,880px)] overflow-auto rounded-b-[var(--radius-panel)] border-t border-line bg-ink-0 focus-visible:outline-offset-[-2px]"
    >
      <pre className="m-0 min-w-max py-4 font-mono text-[13px] leading-[1.7] text-bone [font-variant-ligatures:none]">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="group flex min-h-[1.7em] hover:bg-ink-2">
              <span aria-hidden style={{ width: gutter }} className="sticky left-0 shrink-0 bg-ink-0 pr-4 text-right text-bone-3 tabular-nums select-none group-hover:bg-ink-2">{i + 1}</span>
              <span className="pr-8 whitespace-pre">
                {line.map((t, j) => (t.k === "plain" ? t.v : <span key={j} className={TINT[t.k]}>{t.v}</span>))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
});
