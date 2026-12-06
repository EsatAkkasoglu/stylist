// One quiet band: name + licence line on the left, links on the right, the server's own instructions folded below.
import { ChevronRight } from "lucide-react";
import { useStore } from "../../state/store";
import { PUBLIC_ENDPOINT } from "../../mcp/client";
import { LogoMark } from "./LogoMark";
import { LICENCE_EMAIL, REPO_URL } from "./links";

const LINK = "text-bone-2 underline-offset-4 transition-colors hover:text-bone hover:underline";

export default function Footer() {
  const instructions = useStore(s => s.server?.instructions);
  const name = useStore(s => s.server?.name);
  const version = useStore(s => s.server?.version);

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-[var(--gutter)] py-10 text-sm">
        <div className="flex flex-col gap-x-10 gap-y-4 md:flex-row md:items-baseline md:justify-between">
          <p className="max-w-[65ch] leading-relaxed text-bone-2">
            <span className="mr-2 inline-flex items-center gap-1.5 align-[-0.2em] font-semibold text-bone"><LogoMark className="size-4" /> AstroCom Stylist</span>
            yalnızca <strong className="font-semibold text-bone">ticari olmayan kullanım</strong> içindir. Ticari lisans:{" "}
            <a href={`mailto:${LICENCE_EMAIL}`} className="break-all text-signal-ink underline underline-offset-4">{LICENCE_EMAIL}</a>
          </p>
          <nav aria-label="Bağlantılar" className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
            <a href={REPO_URL} target="_blank" rel="noreferrer noopener" className={LINK}>GitHub deposu</a>
            <a href={PUBLIC_ENDPOINT} target="_blank" rel="noreferrer noopener" className={`${LINK} font-mono text-[13px] break-all`}>{PUBLIC_ENDPOINT}</a>
          </nav>
        </div>
        {instructions && (
          <details className="group">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-bone-3 select-none hover:text-bone [&::-webkit-details-marker]:hidden">
              <ChevronRight aria-hidden className="size-3.5 transition-transform group-open:rotate-90" />
              Sunucu talimatı
              {name && <span className="ml-1 font-mono text-xs">{name} {version}</span>}
            </summary>
            <p className="mt-3 max-w-[80ch] rounded-xl bg-ink-2/70 px-4 py-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-bone-2">{instructions}</p>
          </details>
        )}
      </div>
    </footer>
  );
}
