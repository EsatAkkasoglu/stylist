// Fixed top bar, kept quiet: brand, connection (dot, word, latency), mode switch, palette, call log, licence.
// Server name, version, tool count and endpoint live in the Bağlan view, not here.
import { Command, PanelRight } from "lucide-react";
import { connect, ui, useStore } from "../../state/store";
import { fmtMs } from "../../mcp/parse";
import { cn } from "../../lib/cn";
import { Badge, IconButton, Kbd, ModKey, Segmented, StatusDot } from "../../ui";
import type { ConnectionMode } from "../../mcp/types";
import { LogoMark } from "./LogoMark";

/** green under 150 ms, neutral under 400, amber under 900, red above */
const latencyTone = (ms: number | null) =>
  ms === null ? "text-bone-3" : ms < 150 ? "text-live" : ms < 400 ? "text-bone-2" : ms < 900 ? "text-think" : "text-alarm";

const STATUS_TR = { online: "bağlı", connecting: "bağlanıyor", offline: "çevrimdışı" } as const;

export default function StatusBar() {
  const status = useStore(s => s.status);
  const mode = useStore(s => s.mode);
  const fallback = useStore(s => s.fallback);
  const latency = useStore(s => s.latency);
  const calls = useStore(s => s.calls.length);

  const tone = status === "online" ? "live" : status === "connecting" ? "think" : "alarm";
  const shownMode: ConnectionMode = fallback ? "mock" : mode;

  return (
    <header
      className="glass fixed inset-x-0 top-0 z-50 flex h-[var(--statusbar-h)] items-center gap-3 border-x-0 border-t-0 px-[var(--gutter)] text-[13px]"
      aria-label="Durum çubuğu"
    >
      <a href="#" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0 }); }} className="flex shrink-0 items-center gap-2 font-bold tracking-[-0.01em] text-bone">
        <LogoMark className="size-[18px]" />
        <span className="hidden sm:inline">AstroCom Stylist</span>
        <span className="sm:hidden">Stylist</span>
      </a>

      <span aria-hidden className="hidden h-4 w-px shrink-0 bg-line-strong sm:block" />

      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex items-center gap-2">
          <StatusDot tone={tone} pulse={status === "connecting"} />
          <span className="sr-only" role="status">MCP {STATUS_TR[status]}</span>
          <span className="hidden text-bone-2 md:inline" aria-hidden>{STATUS_TR[status]}</span>
        </span>
        {fallback && <Badge tone="think" className="whitespace-nowrap" title="Canlı sunucuya ulaşılamadı; kayıtlı gerçek yanıtlar kullanılıyor"><span className="sm:hidden">kayıt</span><span className="max-sm:hidden">kayıtlı yanıtlar</span></Badge>}
        <span className={cn("font-mono text-xs whitespace-nowrap tabular-nums transition-colors", latencyTone(latency))} title="JSON-RPC ping gidiş-dönüş süresi">
          {status === "online" ? fmtMs(latency ?? undefined) : "—"}
        </span>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Segmented<ConnectionMode>
          id="statusbar-mode"
          label="Bağlantı kipi"
          size="sm"
          className="max-md:hidden"
          value={shownMode}
          onChange={v => { void (v === "live" ? connect("live", { fallback: false }) : connect("mock")); }}
          options={[{ value: "live", label: "Canlı" }, { value: "mock", label: "Mock" }]}
        />
        <button
          onClick={() => ui.openPalette()}
          aria-keyshortcuts="Control+K Meta+K"
          className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-ink-2/70 pr-1 pl-2 text-bone-2 transition-colors hover:border-line-strong hover:text-bone"
        >
          <Command className="size-3.5 sm:hidden" aria-hidden />
          <span className="sr-only sm:not-sr-only sm:text-xs">Komutlar</span>
          <span className="hidden items-center gap-0.5 sm:inline-flex" aria-hidden><ModKey /><Kbd>K</Kbd></span>
        </button>
        <IconButton label="Araç çağrılarını aç" onClick={() => ui.openInspector()} className="relative size-7!">
          <PanelRight className="size-4" />
          {calls > 0 && <span aria-hidden className="absolute top-0.5 right-0.5 size-2 rounded-full bg-signal ring-2 ring-ink-1" />}
        </IconButton>
        <span className="hidden lg:contents">
          <Badge
            tone="neutral"
            className="cursor-help"
            title="Stylist yalnızca ticari olmayan kullanım içindir (PolyForm Noncommercial 1.0.0 + ek şartlar). Ticari lisans: esat.akkasoglu@astrocom.space"
          >
            Ticari değil
          </Badge>
        </span>
      </div>
    </header>
  );
}
