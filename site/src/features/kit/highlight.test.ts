import { describe, expect, it } from "vitest";
import { langOf, tokenize, toLines, type Lang } from "./highlight";

const of = (src: string, lang: Lang, k: string) => tokenize(src, lang).filter(t => t.k === k).map(t => t.v);

describe("highlight", () => {
  it("finds comments, strings, keywords and numbers in Python", () => {
    const src = 'def mix(fps=24):\n    """Duck the bed."""\n    # under voice\n    return "ok"  # done\n';
    expect(of(src, "py", "kw")).toEqual(["def", "return"]);
    expect(of(src, "py", "str")).toEqual(['"""Duck the bed."""', '"ok"']);
    expect(of(src, "py", "com")).toEqual(["# under voice", "# done"]);
    expect(of(src, "py", "num")).toEqual(["24"]);
  });

  it("handles JS block comments, templates and escaped quotes", () => {
    const src = "/* rig */ export const s = `a\n${1}`; const q = 'it\\'s'; // end";
    expect(of(src, "js", "com")).toEqual(["/* rig */", "// end"]);
    expect(of(src, "js", "str")).toEqual(["`a\n${1}`", "'it\\'s'"]);
    expect(of(src, "js", "kw")).toEqual(["export", "const", "const"]);
  });

  it("keeps $# and ${#x} as shell code, not comments", () => {
    const src = '#!/bin/sh\necho "$#" ${#x} # count\n';
    expect(of(src, "sh", "com")).toEqual(["#!/bin/sh", "# count"]);
  });

  it("round-trips every language unchanged", () => {
    const samples: [string, Lang][] = [
      ["x = 'unterminated\ny = 2 # c\n", "py"],
      ["const a = 0x1F; /* open", "js"],
      ["for f in *.wav; do echo '$f\\'; done", "sh"],
      ["<!-- c --><div class=\"a\">1</div>", "html"],
      ["plain 42 text", "text"],
    ];
    for (const [src, lang] of samples) {
      const toks = tokenize(src, lang);
      expect(toks.map(t => t.v).join("")).toBe(src);
      expect(toLines(toks).map(l => l.map(t => t.v).join("")).join("\n")).toBe(src);
    }
  });

  it("maps extensions to languages", () => {
    expect([langOf("a/b.py"), langOf("x.mjs"), langOf("setup.sh"), langOf("index.html"), langOf("README.md")]).toEqual(["py", "js", "sh", "html", "text"]);
  });
});
