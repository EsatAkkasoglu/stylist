// A small, safe syntax tint for kit sources: comments, strings, keywords, numbers. Returns tokens (plain text),
// never HTML; the viewer builds React elements from them. Concatenating every token gives the input back unchanged.

export type Lang = "py" | "js" | "sh" | "html" | "text";
export type TokenKind = "plain" | "com" | "str" | "kw" | "num";
export interface Token { k: TokenKind; v: string }

export function langOf(path: string): Lang {
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  if (ext === "py") return "py";
  if (ext === "js" || ext === "mjs" || ext === "cjs" || ext === "ts" || ext === "tsx" || ext === "jsx") return "js";
  if (ext === "sh" || ext === "bash") return "sh";
  if (ext === "html" || ext === "htm") return "html";
  return "text";
}

const words = (s: string) => new Set(s.split(" "));
const KEYWORDS: Record<Lang, Set<string>> = {
  py: words("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self"),
  js: words("async await break case catch class const continue debugger default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while with yield"),
  sh: words("if then else elif fi for while until do done case esac in function return exit local export set unset shift source echo cd readonly"),
  html: words("html head body script style link meta div canvas title"),
  text: new Set(),
};

interface Rules { line?: string; block?: [string, string]; quotes: string[]; triple: boolean }
const RULES: Record<Lang, Rules> = {
  py: { line: "#", quotes: ['"', "'"], triple: true },
  js: { line: "//", block: ["/*", "*/"], quotes: ['"', "'", "`"], triple: false },
  sh: { line: "#", quotes: ['"', "'"], triple: false },
  html: { block: ["<!--", "-->"], quotes: ['"', "'"], triple: false },
  text: { quotes: [], triple: false },
};

const IDENT = /[A-Za-z_$][\w$]*/y;
const NUMBER = /(?:0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)/y;

function stickyMatch(re: RegExp, s: string, i: number): string | null {
  re.lastIndex = i;
  const m = re.exec(s);
  return m ? m[0] : null;
}

/** end index (exclusive) of a string starting at i with quote q */
function stringEnd(s: string, i: number, q: string, lang: Lang): number {
  const multiline = q.length === 3 || q === "`";
  const escapes = !(lang === "sh" && q === "'");
  let j = i + q.length;
  while (j < s.length) {
    if (escapes && s[j] === "\\") { j += 2; continue; }
    if (s.startsWith(q, j)) return j + q.length;
    if (!multiline && s[j] === "\n") return j;   // unterminated: stop at the line end
    j++;
  }
  return s.length;
}

export function tokenize(src: string, lang: Lang): Token[] {
  const r = RULES[lang], kw = KEYWORDS[lang];
  const out: Token[] = [];
  const push = (k: TokenKind, v: string) => {
    if (!v) return;
    const last = out[out.length - 1];
    if (last && last.k === k && k === "plain") last.v += v;
    else out.push({ k, v });
  };
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    // line comment (in shell only at a word start, so $# and ${#x} stay code)
    if (r.line && src.startsWith(r.line, i) && (lang !== "sh" || i === 0 || /\s/.test(src[i - 1]!))) {
      const e = src.indexOf("\n", i);
      const end = e < 0 ? src.length : e;
      push("com", src.slice(i, end)); i = end; continue;
    }
    if (r.block && src.startsWith(r.block[0], i)) {
      const e = src.indexOf(r.block[1], i + r.block[0].length);
      const end = e < 0 ? src.length : e + r.block[1].length;
      push("com", src.slice(i, end)); i = end; continue;
    }
    if (r.quotes.includes(c)) {
      const q = r.triple && src.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
      const end = stringEnd(src, i, q, lang);
      push("str", src.slice(i, end)); i = end; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      const w = stickyMatch(IDENT, src, i)!;
      push(kw.has(w) ? "kw" : "plain", w); i += w.length; continue;
    }
    if (/\d/.test(c) && lang !== "text") {
      const n = stickyMatch(NUMBER, src, i)!;
      push("num", n); i += n.length; continue;
    }
    push("plain", c); i++;
  }
  return out;
}

/** split tokens at newlines into lines (a token spanning lines becomes one piece per line) */
export function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    const parts = t.v.split("\n");
    parts.forEach((p, idx) => {
      if (idx > 0) lines.push([]);
      if (p) lines[lines.length - 1]!.push({ k: t.k, v: p });
    });
  }
  return lines;
}
