// Slim banner under the status bar when live failed (recorded answers in use) or the router is offline.
// In the flow (not fixed): it never covers the sticky tab bar, toolbars or inspector and scrolls away with the hero;
// the status bar's "kayıt" badge keeps showing the state after that. The margins clear the fixed status bar while
// Hero keeps its own statusbar padding, so the banner pushes the page once, only in the failure state.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCw, WifiOff, X } from "lucide-react";
import { connect, useStore } from "../../state/store";
import { spring } from "../../lib/motion";
import { cn } from "../../lib/cn";
import { Button, IconButton } from "../../ui";

export default function ConnectionBanner() {
  const status = useStore(s => s.status);
  const fallback = useStore(s => s.fallback);
  const error = useStore(s => s.connError);
  const [dismissed, setDismissed] = useState(false);

  // a new attempt re-arms the banner, so the next failure shows again
  useEffect(() => { if (status === "connecting") setDismissed(false); }, [status]);

  const offline = status === "offline";
  const show = !dismissed && (fallback || offline);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="conn-banner"
          role="alert"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={spring.soft}
          className="relative z-40 mt-[var(--statusbar-h)] -mb-[var(--statusbar-h)] px-[var(--gutter)] pt-2"
        >
          <div className={cn("mx-auto flex border border-line bg-ink-1 max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-l-2 py-2 pr-2 pl-3 shadow-lift",
            offline ? "border-l-alarm" : "border-l-think")}>
            <WifiOff aria-hidden className={offline ? "size-4 shrink-0 text-alarm" : "size-4 shrink-0 text-think"} />
            <div className="min-w-0 flex-[1_1_10rem] text-[13px] leading-snug">
              <span className="font-medium text-bone">
                {offline ? "Yönlendiriciye ulaşılamıyor." : <>Canlı sunucuya ulaşılamadı<span className="max-sm:hidden">; kayıtlı gerçek yanıtlar gösteriliyor</span>.</>}
              </span>
              {error && <span className="ml-1.5 font-mono text-xs break-words text-bone-2 max-sm:hidden">{error}</span>}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button size="sm" variant="secondary" icon={<RotateCw className="size-3.5" aria-hidden />} onClick={() => void connect("live", { fallback: true })}>
                Tekrar dene
              </Button>
              {offline && (
                <Button size="sm" variant="ghost" onClick={() => void connect("mock")}>Mock'a geç</Button>
              )}
              <IconButton label="Uyarıyı kapat" onClick={() => setDismissed(true)} className="size-7!">
                <X className="size-4" />
              </IconButton>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
