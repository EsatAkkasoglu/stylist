// get_kit file list -> folder tree, and the flat list of visible rows the ARIA tree renders.
import type { KitEntry } from "../../mcp/parse";

export interface TreeNode {
  name: string;
  /** full path; folders have no trailing slash */
  path: string;
  kind: "dir" | "file";
  summary: string;
  children: TreeNode[];
}

/** The router takes each file's first comment line as its summary; drop shebangs and comment rulers ("--- materials ---"). */
export function cleanSummary(s: string): string {
  const t = s.trim();
  if (/^!\//.test(t)) return "";
  return t.replace(/^[-=*#\s]{3,}/, "").replace(/[-=*#\s]{3,}$/, "").trim();
}

const order = (a: TreeNode, b: TreeNode) => (a.kind !== b.kind ? (a.kind === "dir" ? -1 : 1) : a.name.localeCompare(b.name, "en"));

export function buildTree(entries: KitEntry[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", kind: "dir", summary: "", children: [] };
  for (const e of entries) {
    const parts = e.path.split("/").filter(Boolean);
    let dir = root;
    parts.slice(0, -1).forEach(part => {
      const path = dir.path ? `${dir.path}/${part}` : part;
      let next = dir.children.find(c => c.kind === "dir" && c.name === part);
      if (!next) { next = { name: part, path, kind: "dir", summary: "", children: [] }; dir.children.push(next); }
      dir = next;
    });
    const name = parts[parts.length - 1];
    if (name) dir.children.push({ name, path: e.path, kind: "file", summary: cleanSummary(e.summary), children: [] });
  }
  const sort = (n: TreeNode) => { n.children.sort(order); n.children.forEach(sort); };
  sort(root);
  return root.children;
}

export const countFiles = (n: TreeNode): number => (n.kind === "file" ? 1 : n.children.reduce((s, c) => s + countFiles(c), 0));

export interface Row { node: TreeNode; level: number; posinset: number; setsize: number; parent: string | null; open: boolean }

/**
 * Visible rows in document order. With a filter, only files whose path or summary match are kept and every folder
 * on their way is shown open, whatever the expanded set says.
 */
export function visibleRows(tree: TreeNode[], expanded: ReadonlySet<string>, filter = ""): Row[] {
  const f = filter.trim().toLocaleLowerCase("tr");
  const keep = (n: TreeNode): boolean =>
    n.kind === "file" ? !f || `${n.path} ${n.summary}`.toLocaleLowerCase("tr").includes(f) : n.children.some(keep);
  const rows: Row[] = [];
  const walk = (nodes: TreeNode[], level: number, parent: string | null) => {
    const shown = nodes.filter(keep);
    shown.forEach((node, i) => {
      const open = node.kind === "dir" && (!!f || expanded.has(node.path));
      rows.push({ node, level, posinset: i + 1, setsize: shown.length, parent, open });
      if (open) walk(node.children, level + 1, node.path);
    });
  };
  walk(tree, 1, null);
  return rows;
}
