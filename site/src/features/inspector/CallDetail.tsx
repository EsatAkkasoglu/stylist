// Expanded view of one tool call: parameters, the result (JSON tree, text or a designed error), the exact JSON-RPC
// request and a re-run.
import { useId, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, OctagonAlert, RotateCcw, Unplug } from "lucide-react";
import { callTool, connect, useStore } from "../../state/store";
import { fmtBytes, resultText } from "../../mcp/parse";
import type { CallRecord } from "../../mcp/types";
import { cn } from "../../lib/cn";
import { Button, CopyButton, JsonView, Skeleton } from "../../ui";

const PREVIEW_LINES = 40;
const BOX = "scroll-thin overflow-auto rounded-xl bg-ink-1 font-mono text-[12.5px] leading-relaxed";

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="px-3 pt-4">
      <div className="mb-2 flex min-h-8 items-center justify-between gap-2">
        <h4 className="text-[13px] font-semibold text-bone">{title}</h4>
        {aside && <div className="flex items-center gap-1.5">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

function ErrorBlock({ icon, title, message, hint, action }: { icon: ReactNode; title: string; message: string; hint: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-alarm/25 bg-alarm/[0.06] p-3.5">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-alarm">{icon}{title}</div>
      <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-bone scroll-thin">{message}</pre>
      <p className="mt-2 text-[13px] leading-relaxed text-bone-2">{hint}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

function TransportError({ rec }: { rec: CallRecord }) {
  const mode = useStore(s => s.mode);
  const msg = rec.error ?? "";
  const offline = /ulaşılamadı|Zaman aşımı|HTTP \d|Geçersiz yanıt|Yanıt yok/.test(msg);
  const hint = msg === "İptal edildi" ? "Aynı araç için yeni bir istek başladığı için bu çağrı iptal edildi."
    : msg === "Bağlı değil" ? "Studio henüz sunucuya bağlanmadı. Bağlantı kurulunca tekrar çalıştırın."
      : offline ? "Araç hiç yanıt vermedi: canlı uç noktaya ulaşılamadı. Kayıtlı gerçek yanıtlarla çalışmaya devam edebilirsiniz."
        : "Sunucu bir JSON-RPC hatası döndürdü; araç çalışmadı.";
  const toMock = mode === "live" && msg !== "İptal edildi";
  const action = msg === "Bağlı değil" || toMock ? (
    <div className="flex flex-wrap gap-2">
      {msg === "Bağlı değil" && <Button size="sm" onClick={() => void connect()}>Yeniden bağlan</Button>}
      {toMock && <Button size="sm" onClick={() => void connect("mock")}>Mock'a geç</Button>}
    </div>
  ) : undefined;
  return <ErrorBlock icon={<Unplug className="size-4" />} title="Aktarım hatası" message={msg} hint={hint} action={action} />;
}

function ToolError({ rec, text }: { rec: CallRecord; text: string }) {
  const mode = useStore(s => s.mode);
  const mockGap = rec.mode === "mock";
  return (
    <ErrorBlock
      icon={<OctagonAlert className="size-4" />}
      title="Araç hatası"
      message={text || "Sunucu hata döndürdü ama mesaj eklemedi."}
      hint={mockGap ? "Mock modu yalnızca kayıtlı çağrıları yanıtlar; canlı sunucu bu isteği üretebilir." : "Sunucu isteği aldı ve reddetti (isError). Parametreleri düzeltip tekrar çalıştırın."}
      action={mockGap && mode === "mock" ? <Button size="sm" onClick={() => void connect("live")}>Canlı moda geç</Button> : undefined}
    />
  );
}

function ResultText({ text }: { text: string }) {
  const [full, setFull] = useState(false);
  const json = useMemo(() => {
    const s = text.trim();
    if (!s.startsWith("{") && !s.startsWith("[")) return undefined;
    try { return { value: JSON.parse(s) as unknown }; } catch { return undefined; }
  }, [text]);
  const lines = useMemo(() => text.split("\n"), [text]);
  if (!text.trim()) return <p className="text-[13px] text-bone-2">Sunucu boş bir yanıt döndürdü.</p>;
  if (json) return <div className={cn(BOX, "max-h-96 py-3 pr-3 pl-6 text-bone-2")}><JsonView value={json.value} defaultOpen={1} /></div>;
  const long = lines.length > PREVIEW_LINES;
  return (
    <>
      <pre tabIndex={0} role="region" aria-label="Sonuç metni" className={cn(BOX, "whitespace-pre-wrap break-words p-3 text-bone-2", full ? "max-h-[70vh]" : "max-h-96")}>
        {full || !long ? text : lines.slice(0, PREVIEW_LINES).join("\n")}
      </pre>
      {long && (
        <button onClick={() => setFull(!full)} aria-expanded={full} className="mt-2 rounded-md text-[13px] font-medium text-signal-ink hover:underline">
          {full ? "İlk 40 satırı göster" : `Tamamını göster (${lines.length} satır)`}
        </button>
      )}
    </>
  );
}

export function CallDetail({ rec }: { rec: CallRecord }) {
  const [rpcOpen, setRpcOpen] = useState(false);
  const rpcId = useId();
  const text = useMemo(() => resultText(rec.result), [rec.result]);
  const size = useMemo(() => fmtBytes(new TextEncoder().encode(text).length), [text]);
  const argsJson = JSON.stringify(rec.args, null, 2);
  const rpc = JSON.stringify({ jsonrpc: "2.0", method: "tools/call", params: { name: rec.tool, arguments: rec.args } }, null, 2);
  const hasArgs = Object.keys(rec.args).length > 0;
  const okText = rec.status === "ok" && text;

  return (
    <div className="pb-1">
      <Section title="Parametreler" aside={<CopyButton size="icon" text={argsJson} label="Parametreleri kopyala" />}>
        {hasArgs
          ? <div className={cn(BOX, "max-h-60 py-3 pr-3 pl-6 text-bone-2")}><JsonView value={rec.args} defaultOpen={3} /></div>
          : <p className="text-[13px] text-bone-2">Parametre yok <code className="ml-1 font-mono text-bone-3">{"{}"}</code></p>}
      </Section>

      <Section
        title="Sonuç"
        aside={okText ? <><span className="font-mono text-[11px] text-bone-3">{size}</span><CopyButton size="icon" text={text} label="Sonucu kopyala" /></> : undefined}
      >
        {rec.status === "running" ? (
          <div className="space-y-2" aria-busy="true" aria-label="Yanıt bekleniyor">
            <Skeleton className="h-3 w-3/4" /><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-2/3" />
          </div>
        ) : rec.error ? <TransportError rec={rec} />
          : rec.result?.isError ? <ToolError rec={rec} text={text} />
            : <ResultText text={text} />}
      </Section>

      <Section title="JSON-RPC" aside={<CopyButton size="icon" text={rpc} label="JSON-RPC isteğini kopyala" />}>
        <button
          onClick={() => setRpcOpen(!rpcOpen)}
          aria-expanded={rpcOpen}
          aria-controls={rpcId}
          className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 text-[13px] text-bone-2 hover:text-bone"
        >
          <ChevronRight className={cn("size-3.5 transition-transform", rpcOpen && "rotate-90")} />
          {rpcOpen ? "Gönderilen isteği gizle" : "Gönderilen isteği göster"}
          <span className="font-mono text-bone-3">tools/call</span>
        </button>
        <AnimatePresence initial={false}>
          {rpcOpen && (
            <motion.pre
              id={rpcId}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(BOX, "mt-2 max-h-72 whitespace-pre-wrap break-words p-3 text-bone-2")}
            >
              {rpc}
            </motion.pre>
          )}
        </AnimatePresence>
      </Section>

      <div className="flex justify-end px-3 pt-4 pb-3">
        <Button
          size="sm"
          variant="secondary"
          disabled={rec.status === "running"}
          onClick={() => void callTool(rec.tool, rec.args, { select: true })}
          icon={<RotateCcw className="size-3.5" />}
        >
          Tekrar çalıştır
        </Button>
      </div>
    </div>
  );
}
