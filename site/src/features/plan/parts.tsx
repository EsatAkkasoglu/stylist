// Small pieces both Plan panes share: lazy markdown, palette swatch, run shimmer, tool/transport error.
import { lazy } from "react";
import { motion } from "motion/react";
import { AlertTriangle, RotateCcw, WifiOff } from "lucide-react";
import { Button, Skeleton, StatusDot } from "../../ui";
import { paletteOf } from "../../data/palettes";
import { resultText } from "../../mcp/parse";
import type { CallRecord } from "../../mcp/types";
import { cn } from "../../lib/cn";

export const Markdown = lazy(() => import("../../ui/Markdown"));

export function MarkdownFallback() {
  return (
    <div className="space-y-3 p-1" aria-hidden>
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-11/12" />
      <Skeleton className="h-3.5 w-4/5" />
    </div>
  );
}

/** a style's real colours as a tiny striped chip */
export function Swatch({ slug, category = "", className }: { slug: string; category?: string; className?: string }) {
  const p = paletteOf(slug, category);
  const cols = p.colors.length ? p.colors.slice(0, 5) : [p.tint];
  return (
    <span aria-hidden className={cn("flex h-5 w-7 shrink-0 overflow-hidden rounded-[5px] border border-line-strong", className)}>
      {cols.map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
    </span>
  );
}

/** live progress while a tool runs: skeleton lines under a moving light band (transform only) */
export function RunningShimmer({ tool, label }: { tool: string; label: string }) {
  return (
    <div role="status" aria-live="polite" className="surface overflow-hidden p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <StatusDot tone="think" pulse />
        <code className="font-mono text-[13px] text-bone">{tool}</code>
        <span className="text-[13px] text-bone-2">{label}</span>
      </div>
      <div className="relative space-y-3" aria-hidden>
        <div className="h-7 w-2/5 rounded-md bg-ink-2" />
        <div className="h-3.5 w-full rounded bg-ink-2" />
        <div className="h-3.5 w-11/12 rounded bg-ink-2" />
        <div className="h-3.5 w-3/4 rounded bg-ink-2" />
        <div className="h-12 w-full rounded-lg bg-ink-2" />
        <div className="h-3.5 w-5/6 rounded bg-ink-2" />
        <motion.div
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-ink-1/90 to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "320%" }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      </div>
    </div>
  );
}

/** result.isError (the tool answered with an error) or record.error (it never answered) */
export function RunError({ record, onRetry, hint }: { record: CallRecord; onRetry: () => void; hint?: string }) {
  const transport = !!record.error;
  const text = transport ? record.error! : resultText(record.result).trim() || "Araç boş bir hata döndürdü.";
  return (
    <div role="alert" className="surface overflow-hidden">
      <div className="flex items-start gap-3 border-b border-alarm/20 bg-alarm/[0.06] px-5 py-4 sm:px-6">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-alarm/30 bg-alarm/10 text-alarm">
          {transport ? <WifiOff className="size-4" /> : <AlertTriangle className="size-4" />}
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold tracking-[-0.01em] text-bone">{transport ? "Bağlantı hatası: araç yanıt vermedi" : "Araç bir hata döndürdü"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-bone-2">
            {transport ? "İstek yönlendiriciye ulaşmadı ya da yarıda kesildi. Bağlantıyı kontrol edip yeniden deneyin." : hint ?? "Sunucunun mesajı aşağıda. Girdiyi düzeltip yeniden çalıştırın."}
          </p>
        </div>
      </div>
      <pre tabIndex={0} role="region" aria-label="Sunucu mesajı" className="scroll-thin max-h-60 overflow-auto px-5 py-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap break-words text-bone sm:px-6">{text}</pre>
      <div className="flex justify-end border-t border-line px-5 py-3 sm:px-6">
        <Button type="button" size="sm" variant="secondary" onClick={onRetry} icon={<RotateCcw className="size-3.5" />}>Aynı girdiyle yeniden dene</Button>
      </div>
    </div>
  );
}
