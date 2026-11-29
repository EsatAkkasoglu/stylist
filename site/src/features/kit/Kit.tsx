// Kit view: get_kit file list as an ARIA tree (filter, arrow keys) + the selected file's source in a code viewer.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronRight, Download, FileCode, FileCode2, FileTerminal, FileText, Folder, FolderOpen, PanelRightOpen, Plug, RefreshCw, Search, TriangleAlert, WifiOff, X } from "lucide-react";
import { connect, ui, useStore } from "../../state/store";
import { useReducedMotionPref, useToolQuery } from "../../state/hooks";
import { fmtBytes, fmtMs, kitSource, parseKitList, resultText } from "../../mcp/parse";
import type { CallRecord } from "../../mcp/types";
import { cn } from "../../lib/cn";
import { Badge, Button, CopyButton, EmptyState, IconButton, SectionHeading, Skeleton, TextInput } from "../../ui";
import { hue } from "../../data/tools";
import { buildTree, cleanSummary, countFiles, visibleRows, type Row } from "./tree";
import { CodeView } from "./CodeView";
import { langOf } from "./highlight";

const CAPTIONS: Record<string, string> = {
  audio: "Ses: miks, vuruş, doğrulama, müzik",
  blender: "Blender: karakter ve kontrol",
  "cartoon-short": "Çizgi film kısası motoru",
  gates: "Kalite kapıları G0–G6",
  motion: "Kamera rig'i ve hareket",
  three: "İskeletsiz 3D",
};
const LANG_LABEL = { py: "Python", js: "JavaScript", sh: "Shell", html: "HTML", text: "Metin" } as const;
const DEFAULT_FILE = "audio/mix_pro.py";
const rowId = (path: string) => `kit-node-${path}`;

function FileIcon({ name, className }: { name: string; className?: string }) {
  const ext = name.slice(name.lastIndexOf(".") + 1);
  const Icon = ext === "py" ? FileCode2 : ext === "sh" ? FileTerminal : ext === "md" ? FileText : FileCode;
  return <Icon className={className} aria-hidden />;
}

function ErrorNotice({ title, text, onRetry }: { title: string; text: string; onRetry?: () => void }) {
  return (
    <EmptyState icon={<TriangleAlert className="size-5 text-alarm" />} title={title}
      action={onRetry && <Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={onRetry}>Tekrar dene</Button>}>
      <span className="block rounded-lg border border-alarm/25 bg-alarm/5 px-3 py-2 text-left font-mono text-xs break-words whitespace-pre-wrap text-bone">{text}</span>
    </EmptyState>
  );
}

function TreeRow({ row, selected, focusable, recorded, onActivate, onFocusRow }: {
  row: Row; selected: boolean; focusable: boolean; recorded: boolean;
  onActivate: (row: Row) => void; onFocusRow: (path: string) => void;
}) {
  const { node, level } = row;
  const dir = node.kind === "dir";
  const caption = dir && level === 1 ? CAPTIONS[node.name] : undefined;
  return (
    <div
      id={rowId(node.path)}
      role="treeitem"
      aria-level={level}
      aria-posinset={row.posinset}
      aria-setsize={row.setsize}
      aria-expanded={dir ? row.open : undefined}
      aria-selected={dir ? undefined : selected}
      tabIndex={focusable ? 0 : -1}
      onClick={() => onActivate(row)}
      onFocus={() => onFocusRow(node.path)}
      style={{ paddingLeft: 8 + (level - 1) * 16 }}
      className={cn(
        "group relative flex cursor-pointer gap-2 rounded-lg py-2 pr-2 transition-colors focus-visible:outline-offset-[-2px]",
        selected ? "bg-ink-3" : "hover:bg-ink-2",
      )}
    >
      {selected && <span aria-hidden className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full" style={{ background: hue("kit") }} />}
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-bone-3">
        {dir && <ChevronRight className={cn("size-3.5 transition-transform duration-150", row.open && "rotate-90")} aria-hidden />}
      </span>
      {dir
        ? (row.open ? <FolderOpen className="mt-0.5 size-4 shrink-0 text-bone-2" aria-hidden /> : <Folder className="mt-0.5 size-4 shrink-0 text-bone-2" aria-hidden />)
        : <span className="mt-0.5 shrink-0" style={selected ? { color: hue("kit") } : undefined}><FileIcon name={node.name} className={cn("size-4", !selected && "text-bone-3")} /></span>}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={cn("truncate font-mono text-[13px]", dir ? "text-bone" : selected ? "text-bone" : "text-bone-2 group-hover:text-bone")}>{node.name}{dir && "/"}</span>
          {dir && <span className="font-mono text-[11px] text-bone-3 tabular-nums">{countFiles(node)}</span>}
          {/* neutral, not live: the selected row is ink-3, where live-on-tint drops under 4.5:1 */}
          {recorded && <Badge className="h-4 px-1 text-[10px]">kayıtlı</Badge>}
        </span>
        {(caption || (!dir && node.summary)) && (
          <span className="mt-0.5 line-clamp-1 text-xs leading-snug text-bone-3">{caption ?? node.summary}</span>
        )}
      </span>
    </div>
  );
}

function Viewer({ path, summary, record, loading, reload, mode, recorded, onPick }: {
  path: string; summary: string; record: CallRecord | null; loading: boolean; reload: () => void;
  mode: "live" | "mock"; recorded: string[]; onPick: (p: string) => void;
}) {
  const source = useMemo(() => (record?.result && !record.result.isError ? kitSource(record.result) : ""), [record]);
  const bytes = useMemo(() => new TextEncoder().encode(source).length, [source]);
  const lineCount = useMemo(() => (source ? source.replace(/\n$/, "").split("\n").length : 0), [source]);
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dir = path.slice(0, path.length - name.length);
  const lang = langOf(path);

  const download = () => {
    const url = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  let body: React.ReactNode;
  if (loading || !record) {
    body = (
      <div role="status" className="space-y-2 border-t border-line p-4" aria-busy="true" aria-label="Dosya yükleniyor">
        {["w-[86%]", "w-[64%]", "w-[72%]", "w-[40%]", "w-[90%]", "w-[55%]", "w-[78%]", "w-[30%]", "w-[68%]", "w-[50%]"].map(w => <Skeleton key={w} className={cn("h-3.5", w)} />)}
      </div>
    );
  } else if (record.error) {
    body = <div className="border-t border-line"><ErrorNotice title="Dosya alınamadı" text={record.error} onRetry={reload} /></div>;
  } else if (record.result?.isError && mode === "mock") {
    body = (
      <div className="border-t border-line">
        <EmptyState icon={<Plug className="size-5" />} title="Bu dosya kayıtlı örneklerde yok"
          action={<Button size="sm" variant="primary" icon={<RefreshCw className="size-3.5" />} onClick={() => void connect("live")}>Canlı bağlantıyı dene</Button>}>
          <span className="block">{resultText(record.result)}</span>
          {recorded.length > 0 && (
            <span className="mt-4 block">
              <span className="label mb-2 block">Kayıtlı dosyalar</span>
              <span className="flex flex-wrap justify-center gap-1.5">
                {recorded.map(f => (
                  <button key={f} type="button" onClick={() => onPick(f)} className="rounded-md border border-line-strong bg-ink-2 px-2 py-1 font-mono text-xs text-bone-2 transition-colors hover:bg-ink-3 hover:text-bone">{f}</button>
                ))}
              </span>
            </span>
          )}
        </EmptyState>
      </div>
    );
  } else if (record.result?.isError) {
    body = <div className="border-t border-line"><ErrorNotice title="Router bu dosyayı vermedi" text={resultText(record.result) || "Hata metni boş."} onRetry={reload} /></div>;
  } else if (!source.trim()) {
    body = <div className="border-t border-line"><EmptyState title="Dosya boş">get_kit bu yol için içerik döndürmedi.</EmptyState></div>;
  } else {
    body = <CodeView path={path} source={source} />;
  }

  const ready = !!source && !loading;
  return (
    <section aria-labelledby="kit-file-title" className="surface min-w-0">
      <header className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1">
            <h3 id="kit-file-title" className="truncate font-mono text-[15px] font-medium">
              <span className="text-bone-3">{dir}</span><span className="text-bone">{name}</span>
            </h3>
            {ready ? (
              <dl className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[13px] text-bone-3 tabular-nums [&>div]:flex [&>div+div]:before:mr-2 [&>div+div]:before:content-['·']">
                <div><dt className="sr-only">Dil</dt><dd>{LANG_LABEL[lang]}</dd></div>
                <div><dt className="sr-only">Satır</dt><dd>{lineCount.toLocaleString("tr-TR")} satır</dd></div>
                <div><dt className="sr-only">Boyut</dt><dd>{fmtBytes(bytes)}</dd></div>
                {record?.ms !== undefined && <div><dt className="sr-only">Yanıt süresi</dt><dd className="font-mono text-xs">{fmtMs(record.ms)}</dd></div>}
              </dl>
            ) : loading ? <Skeleton className="mt-2 h-4 w-40" /> : null}
          </div>
          {record && !loading && (
            <div className="flex items-center gap-1.5">
              {ready && (
                <CopyButton variant="primary" text={source} />
              )}
              {ready && <Button size="sm" icon={<Download className="size-3.5" />} onClick={download}>İndir</Button>}
              <Button size="sm" variant="ghost" icon={<PanelRightOpen className="size-3.5" />} onClick={() => ui.selectCall(record.id)}>Çağrıyı incele</Button>
            </div>
          )}
        </div>
        {summary && <p className="max-w-[65ch] text-[15px] leading-relaxed text-bone-2">{summary}</p>}
      </header>
      {body}
    </section>
  );
}

export default function Kit() {
  const status = useStore(s => s.status);
  const mode = useStore(s => s.mode);
  const connError = useStore(s => s.connError);
  const reduced = useReducedMotionPref();

  const list = useToolQuery("get_kit");
  const entries = useMemo(() => parseKitList(list.record?.result), [list.record]);
  const tree = useMemo(() => buildTree(entries), [entries]);

  const [expandedState, setExpanded] = useState<Set<string> | null>(null);
  const expanded = useMemo(() => expandedState ?? new Set(tree.filter(n => n.kind === "dir").map(n => n.path)), [expandedState, tree]);
  const [filter, setFilter] = useState("");
  const rows = useMemo(() => visibleRows(tree, expanded, filter), [tree, expanded, filter]);

  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? (entries.some(e => e.path === DEFAULT_FILE) ? DEFAULT_FILE : null);
  const summary = cleanSummary(entries.find(e => e.path === selected)?.summary ?? "");
  const file = useToolQuery("get_kit", { file: selected ?? "" }, !!selected);
  const fileRecord = file.record && file.record.args.file === selected ? file.record : null;

  const [recorded, setRecorded] = useState<string[]>([]);
  useEffect(() => {
    if (mode !== "mock") return;
    let live = true;
    void import("../../mcp/mock").then(m => { if (live) setRecorded(m.RECORDED_KIT_FILES); });
    return () => { live = false; };
  }, [mode]);

  const [focusPath, setFocusPath] = useState<string | null>(null);
  const focusTarget = rows.some(r => r.node.path === focusPath) ? focusPath : rows.find(r => r.node.path === selected)?.node.path ?? rows[0]?.node.path ?? null;
  const viewerRef = useRef<HTMLDivElement>(null);

  const toggle = (path: string, open?: boolean) => {
    if (filter) return;   // while filtering every folder on the way to a match stays open
    const s = new Set(expanded);
    if (open ?? !s.has(path)) s.add(path); else s.delete(path);
    setExpanded(s);
  };

  const pick = (path: string) => {
    setPicked(path);
    // stacked layout: bring the viewer into sight when it starts below the fold
    const top = viewerRef.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight * 0.8) viewerRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  const activate = (row: Row) => {
    setFocusPath(row.node.path);
    if (row.node.kind === "dir") toggle(row.node.path);
    else pick(row.node.path);
  };

  const moveFocus = (path: string | undefined) => {
    if (!path) return;
    setFocusPath(path);
    document.getElementById(rowId(path))?.focus();
  };

  const onTreeKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = rows.findIndex(r => r.node.path === focusTarget);
    const row = rows[i];
    if (!row) return;
    const handled = () => { e.preventDefault(); e.stopPropagation(); };
    switch (e.key) {
      case "ArrowDown": handled(); moveFocus(rows[i + 1]?.node.path); break;
      case "ArrowUp": handled(); moveFocus(rows[i - 1]?.node.path); break;
      case "Home": handled(); moveFocus(rows[0]?.node.path); break;
      case "End": handled(); moveFocus(rows[rows.length - 1]?.node.path); break;
      case "ArrowRight":
        handled();
        if (row.node.kind === "dir") { if (!row.open) toggle(row.node.path, true); else moveFocus(rows[i + 1]?.node.path); }
        break;
      case "ArrowLeft":
        handled();
        if (row.node.kind === "dir" && row.open && !filter) toggle(row.node.path, false);
        else moveFocus(row.parent ?? undefined);
        break;
      case "Enter":
      case " ":
        handled(); activate(row); break;
    }
  };

  let treeBody: React.ReactNode;
  if (status === "offline") {
    treeBody = (
      <EmptyState icon={<WifiOff className="size-5" />} title="Router'a bağlı değil"
        action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={() => void connect()}>Yeniden bağlan</Button>}>
        {connError ?? "Bağlantı koptu."}
      </EmptyState>
    );
  } else if (list.loading || !list.record) {
    treeBody = (
      <div role="status" className="space-y-2 p-2" aria-busy="true" aria-label="Dosya listesi yükleniyor">
        {Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className={cn("h-9", i % 3 ? "ml-6" : "")} />)}
      </div>
    );
  } else if (list.record.error) {
    treeBody = <ErrorNotice title="Liste alınamadı" text={list.record.error} onRetry={list.reload} />;
  } else if (list.record.result?.isError) {
    treeBody = <ErrorNotice title="Router listeyi vermedi" text={resultText(list.record.result) || "Hata metni boş."} onRetry={list.reload} />;
  } else if (!entries.length) {
    treeBody = <EmptyState title="Kit boş" action={<Button size="sm" icon={<RefreshCw className="size-3.5" />} onClick={list.reload}>Yeniden iste</Button>}>get_kit hiç dosya listelemedi.</EmptyState>;
  } else if (!rows.length) {
    treeBody = (
      <EmptyState icon={<Search className="size-5" />} title="Eşleşen dosya yok" action={<Button size="sm" onClick={() => setFilter("")}>Filtreyi temizle</Button>}>
        "{filter}" hiçbir dosya yolunda ya da açıklamasında geçmiyor.
      </EmptyState>
    );
  } else {
    treeBody = (
      <div role="tree" aria-label="Kit dosyaları" onKeyDown={onTreeKey} className="flex flex-col gap-px p-1.5">
        {rows.map(r => (
          <TreeRow
            key={r.node.path}
            row={r}
            selected={r.node.path === selected}
            focusable={r.node.path === focusTarget}
            recorded={mode === "mock" && r.node.kind === "file" && recorded.includes(r.node.path)}
            onActivate={activate}
            onFocusRow={setFocusPath}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="@container">
      <SectionHeading title="Üretim kiti">
        Kullanıcının Claude'u bu dosyaları kendi projesine kaydedip orada çalıştırır. Bir dosya seçin, kopyalayın ya da indirin.
      </SectionHeading>

      {/* side by side only from ~900px of container: narrower, the code column clipped most lines */}
      <div className="grid items-start gap-5 @4xl:grid-cols-[260px_minmax(0,1fr)] @6xl:grid-cols-[300px_minmax(0,1fr)]">
        <section aria-label="Dosyalar" className="surface flex min-w-0 flex-col @4xl:sticky @4xl:top-[calc(var(--statusbar-h)+16px)] @4xl:max-h-[calc(100dvh-var(--statusbar-h)-32px)]">
          <div className="border-b border-line p-2">
            <label htmlFor="kit-filter" className="sr-only">Dosyaları filtrele</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-bone-3" aria-hidden />
              <TextInput
                id="kit-filter"
                type="search"
                value={filter}
                onChange={e => setFilter(e.target.value)}
                onKeyDown={e => { if (e.key === "Escape" && filter) { e.preventDefault(); setFilter(""); } }}
                placeholder="Dosya ara"
                className="h-9 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
                autoComplete="off"
                spellCheck={false}
              />
              {filter && (
                <IconButton label="Filtreyi temizle" onClick={() => setFilter("")} className="absolute top-1/2 right-1 size-7 -translate-y-1/2">
                  <X className="size-3.5" />
                </IconButton>
              )}
            </div>
          </div>
          <div className="scroll-thin max-h-[52vh] min-h-0 overflow-y-auto @4xl:max-h-none @4xl:flex-1">{treeBody}</div>
          {mode === "mock" && recorded.length > 0 && (
            <p className="border-t border-line px-3 py-2 text-xs leading-relaxed text-bone-2">
              Mock modu: yalnızca <Badge className="h-4 px-1 text-[10px]">kayıtlı</Badge> dosyaların kaynağı var.
            </p>
          )}
        </section>

        <div ref={viewerRef} className="min-w-0 scroll-mt-[calc(var(--statusbar-h)+16px)]">
          {selected ? (
            <Viewer path={selected} summary={summary} record={fileRecord} loading={file.loading || !fileRecord} reload={file.reload} mode={mode} recorded={recorded} onPick={pick} />
          ) : (
            <section className="surface">
              <EmptyState icon={<FileCode className="size-5" />} title={entries.length ? "Bir dosya seçin" : "Dosya listesi bekleniyor"}>
                Soldaki ağaçtan bir dosya seçince kaynağı burada açılır; kopyalayabilir ya da indirebilirsiniz.
              </EmptyState>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
