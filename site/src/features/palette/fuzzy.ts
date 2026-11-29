// Small fuzzy scorer for the command palette. Tiers: prefix > word start > substring > subsequence.
// Turkish-insensitive: toLocaleLowerCase("tr") and diacritics folded (ş→s, ğ→g, ı→i, İ→i ...), one code unit per
// code unit so match indices point straight into the original string for highlighting.

export interface Match { score: number; indices: number[] }

function foldChar(c: string): string {
  const l = c.toLocaleLowerCase("tr");
  if (l === "ı") return "i";
  const f = l.normalize("NFD").replace(/\p{M}+/gu, "");
  return f.length === 1 ? f : l.length === 1 ? l : c;
}

/** lowercase (Turkish rules) + diacritics folded, same length as the input */
export function fold(s: string): string {
  let out = "";
  for (let i = 0; i < s.length; i++) out += foldChar(s[i]!);
  return out;
}

const WORD = /[\p{L}\p{N}]/u;
const isBoundary = (t: string, i: number) => i === 0 || !WORD.test(t[i - 1]!);
const run = (start: number, n: number) => Array.from({ length: n }, (_, k) => start + k);

/** Score bands: prefix 999-1000, word start 649-800, substring 449-600, subsequence 1-400. null = no match. */
export function fuzzyScore(query: string, text: string): Match | null {
  const q = fold(query.trim());
  if (!q) return { score: 0, indices: [] };
  const t = fold(text);
  const short = Math.min(t.length, 100) / 100; // shorter text wins a tie
  if (t.startsWith(q)) return { score: 1000 - short, indices: run(0, q.length) };
  const first = t.indexOf(q);
  if (first >= 0) {
    for (let i = first; i >= 0; i = t.indexOf(q, i + 1))
      if (isBoundary(t, i)) return { score: 800 - Math.min(i, 150) - short, indices: run(i, q.length) };
    return { score: 600 - Math.min(first, 150) - short, indices: run(first, q.length) };
  }
  // subsequence: spaces in the query are free, word starts and runs earn a bonus, gaps cost
  const qs = q.replace(/\s+/g, "");
  const indices: number[] = [];
  let bonus = 0, gaps = 0, ti = 0;
  for (const ch of qs) {
    const at = t.indexOf(ch, ti);
    if (at < 0) return null;
    const prev = indices[indices.length - 1];
    if (prev !== undefined && at === prev + 1) bonus += 6;
    else if (prev !== undefined) gaps += at - prev - 1;
    if (isBoundary(t, at)) bonus += 10;
    indices.push(at);
    ti = at + 1;
  }
  // ponytail: spread-out hits on 3+ letters are noise ("murek" in "isometric-picture-book"); a span cap filters them
  if (qs.length >= 3 && indices[indices.length - 1]! - indices[0]! + 1 > qs.length * 3) return null;
  return { score: Math.max(1, Math.min(400, 200 + bonus - gaps - indices[0]!)), indices };
}

/** Best match over several fields of one item; later fields cost a little so the label wins a tie. */
export function matchFields(query: string, fields: (string | undefined)[]): (Match & { field: number }) | null {
  let best: (Match & { field: number }) | null = null;
  fields.forEach((f, i) => {
    if (!f) return;
    const m = fuzzyScore(query, f);
    if (m && (!best || m.score - i * 1.5 > best.score)) best = { score: m.score - i * 1.5, indices: m.indices, field: i };
  });
  return best;
}
