// "Bağlan" view: the one thing to do here is copy the endpoint into Claude. Claude Code, mcpServers JSON and the
// shipped skills follow (the last two folded), then a live connection test, the server facts and the licence.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, ChevronRight, CircleCheck, CircleX, Copy, LoaderCircle, Play, Plug, ShieldAlert } from "lucide-react";
import { useStore } from "../../state/store";
import { HttpMcpClient, PUBLIC_ENDPOINT } from "../../mcp/client";
import { fmtMs } from "../../mcp/parse";
import { copyText } from "../../lib/clipboard";
import { cn } from "../../lib/cn";
import { hue } from "../../data/tools";
import { Badge, Button, CopyButton, SectionHeading, Skeleton, StatusDot } from "../../ui";
import { LICENCE_EMAIL, REPO_URL } from "../shell/links";

const CLI = `claude mcp add --transport http stylist ${PUBLIC_ENDPOINT}`;
const JSON_CONFIG = JSON.stringify({ mcpServers: { stylist: { type: "http", url: PUBLIC_ENDPOINT } } }, null, 2);
const SKILLS_INSTALL = `git clone ${REPO_URL}
mkdir -p ~/.claude/skills
cp -r stylist/skills/* ~/.claude/skills/`;

// one line each, from skills/<name>/SKILL.md
const SKILLS = [
  { name: "stylist-operator", text: "Kısa bir filmi (lansman, açıklayıcı, tanıtım) operatör olarak baştan sona yürütür: sabit kurallı brif, önce yazılıp ölçülen müzik, karelerden incelenen önizleme kapıları, notlardan sürümlü görevler." },
  { name: "stylist-character", text: "Tarifinizden yerel Blender'da animasyona hazır 3D karakter kurar: kafa boyu ölçüleri, quad mesh, IK'li .L/.R iskelet, otomatik ağırlıklar ve ölçülü kontrol sayfası." },
  { name: "stylist-cartoon-short", text: "Dikey çizgi film kısası (20-60 sn, 1080×1920): 10 fikir, senaryo, ardından sizin seslendirmenizden müzikli ve efektli bitmiş MP4." },
];

const P = "max-w-[65ch] text-[15px] leading-relaxed text-bone-2";
const C = "font-mono text-[0.9em] text-bone";

function CodeBlock({ code, label, copyLabel = "Kopyala" }: { code: string; label: string; copyLabel?: string }) {
  return (
    <figure className="relative overflow-hidden rounded-xl bg-ink-2/70">
      <figcaption className="px-4 pt-2.5 text-xs text-bone-3">{label}</figcaption>
      <CopyButton text={code} size="icon" label={copyLabel} className="absolute top-1.5 right-1.5" />
      {/* focusable + named, so the horizontal scroller can be reached and scrolled from the keyboard everywhere */}
      <pre tabIndex={0} role="region" aria-label={`${label} kodu`} className="scroll-thin focus-visible:-outline-offset-2 overflow-x-auto px-4 pt-1.5 pb-3.5 font-mono text-[13px] leading-relaxed text-bone"><code>{code}</code></pre>
    </figure>
  );
}

const Crumb = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-7 items-center rounded-lg bg-ink-2 px-2.5 text-[13px] font-medium text-bone">{children}</span>
);

/** folded secondary route: native details, so it opens from the keyboard and in find-in-page */
function Fold({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="group border-t border-line">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 py-4 text-[15px] font-semibold text-bone select-none hover:text-signal-ink [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 shrink-0 text-bone-3 transition-transform group-open:rotate-90" />
        {title}
      </summary>
      <div className="flex flex-col gap-4 pb-6 pl-6.5">{children}</div>
    </details>
  );
}

/** the view's primary action */
function CopyEndpoint() {
  const [done, setDone] = useState(false);
  const onClick = async () => { if (await copyText(PUBLIC_ENDPOINT)) { setDone(true); setTimeout(() => setDone(false), 1400); } };
  return (
    <Button variant="primary" size="lg" magnetic onClick={() => void onClick()} aria-live="polite" className="shrink-0"
      icon={done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}>
      {done ? "Kopyalandı" : "Adresi kopyala"}
    </Button>
  );
}

function AddToClaude() {
  return (
    <section aria-labelledby="add-title" className="surface p-5 sm:p-8">
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-xl"
          style={{ color: hue("connect"), background: `color-mix(in oklab, ${hue("connect")} 12%, transparent)` }}>
          <Plug className="size-[18px]" />
        </span>
        <h3 id="add-title" className="text-lg font-bold tracking-[-0.01em] text-bone">Claude Desktop ve claude.ai</h3>
      </div>
      <p className={cn(P, "mt-3")}>Adresi kopyalayın ve ayarlarda özel bağlayıcı olarak yapıştırın.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <code className="min-w-0 flex-1 rounded-xl bg-ink-2 px-4 py-3 font-mono text-[15px] break-all text-bone">{PUBLIC_ENDPOINT}</code>
        <CopyEndpoint />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-1.5" aria-label="Settings, Connectors, Add custom connector">
        <Crumb>Settings</Crumb><ArrowRight aria-hidden className="size-3.5 text-bone-3" />
        <Crumb>Connectors</Crumb><ArrowRight aria-hidden className="size-3.5 text-bone-3" />
        <Crumb>Add custom connector</Crumb>
      </div>
    </section>
  );
}

function OtherClients() {
  return (
    <section aria-labelledby="cli-title" className="surface px-5 pt-5 sm:px-8 sm:pt-7">
      <div className="flex flex-col gap-3 pb-6">
        <h3 id="cli-title" className="text-lg font-bold tracking-[-0.01em] text-bone">Claude Code</h3>
        <p className={P}>Terminalde bir kez çalıştırın; ardından <code className={C}>/mcp</code> ile bağlı olduğunu görün.</p>
        <CodeBlock label="terminal" code={CLI} copyLabel="Komutu kopyala" />
      </div>
      <Fold title={<><code className="font-mono text-[14px]">mcpServers</code> kullanan istemciler</>}>
        <p className={P}>Yapılandırma dosyasına (ör. <code className={C}>.mcp.json</code>) ekleyin:</p>
        <CodeBlock label="json" code={JSON_CONFIG} copyLabel="JSON'u kopyala" />
      </Fold>
      <Fold title="Claude skill'leri (isteğe bağlı)">
        <p className={P}>
          Depoda üç hazır skill gelir. Her biri ilgili rehberi <code className={C}>get_guide</code> ile yükleyip adım adım izler;
          Claude Code'da adıyla (ör. <code className={C}>/stylist-operator</code>) çağrılır.
        </p>
        <ul className="flex flex-col gap-4">
          {SKILLS.map(s => (
            <li key={s.name}>
              <a href={`${REPO_URL}/tree/main/skills/${s.name}`} target="_blank" rel="noreferrer noopener" className="font-mono text-[13px] font-medium text-bone underline-offset-3 hover:text-signal-ink hover:underline">
                skills/{s.name}
              </a>
              <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-bone-2">{s.text}</p>
            </li>
          ))}
        </ul>
        <CodeBlock label="kurulum · macOS / Linux" code={SKILLS_INSTALL} copyLabel="Kurulum komutlarını kopyala" />
        <p className="text-sm leading-relaxed text-bone-3">
          Windows'ta klasörleri <code className="font-mono text-[0.9em] text-bone-2">%USERPROFILE%\.claude\skills\</code> altına kopyalayın. Skill'ler bağlı Stylist MCP'yi kullanır.
        </p>
      </Fold>
    </section>
  );
}

// ---------- live connection test on its own client, so the app's connection is never touched ----------
type StepState = { status: "idle" | "running" | "ok" | "error"; ms?: number; detail?: string };
const TEST_STEPS = [
  { key: "initialize", label: "initialize", hint: "sunucu bilgisi ve talimat" },
  { key: "tools", label: "tools/list", hint: "araç listesi ve şemalar" },
  { key: "ping", label: "ping", hint: "gidiş-dönüş süresi" },
] as const;
const IDLE: StepState[] = TEST_STEPS.map(() => ({ status: "idle" }));

function ConnectionTest() {
  const endpoint = useStore(s => s.endpoint);
  const [steps, setSteps] = useState<StepState[]>(IDLE);
  const [running, setRunning] = useState(false);
  const ac = useRef<AbortController | null>(null);
  useEffect(() => () => ac.current?.abort(), []);

  const run = useCallback(async () => {
    ac.current?.abort();
    const c = (ac.current = new AbortController());
    const client = new HttpMcpClient(endpoint);
    const set = (i: number, s: StepState) => setSteps(prev => prev.map((p, j) => (j === i ? s : p)));
    setSteps(IDLE);
    setRunning(true);
    const jobs: (() => Promise<string>)[] = [
      async () => { const s = await client.initialize(c.signal); return `${s.name} ${s.version} · protokol ${s.protocolVersion}`; },
      async () => { const t = await client.listTools(c.signal); return `${t.length} araç: ${t.map(x => x.name).join(", ")}`; },
      async () => `${await client.ping(c.signal)} ms yanıt`,
    ];
    for (let i = 0; i < jobs.length; i++) {
      set(i, { status: "running" });
      const t0 = performance.now();
      try {
        const detail = await jobs[i]!();
        if (c.signal.aborted) return;
        set(i, { status: "ok", ms: Math.round(performance.now() - t0), detail });
      } catch (e) {
        if (c.signal.aborted) return;
        set(i, { status: "error", ms: Math.round(performance.now() - t0), detail: e instanceof Error ? e.message : String(e) });
        break;   // later steps need a working server
      }
    }
    setRunning(false);
  }, [endpoint]);

  const done = steps.every(s => s.status === "ok");
  const failed = steps.some(s => s.status === "error");

  return (
    <section aria-labelledby="conn-test-title" className="surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-[1_1_18rem]">
          <h3 id="conn-test-title" className="text-lg font-bold tracking-[-0.01em] text-bone">Bağlantıyı test et</h3>
          <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-bone-2">
            Stüdyonun bağlandığı uç noktaya ayrı bir istemciyle üç JSON-RPC isteği gönderir; stüdyonun bağlantısına dokunmaz ve
            araç çağrısı sayılmaz.
          </p>
        </div>
        <Button variant="secondary" onClick={() => void run()} disabled={running}
          icon={running ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />}>
          {running ? "Test ediliyor" : done || failed ? "Yeniden test et" : "Testi başlat"}
        </Button>
      </div>

      <ol className="mt-5 divide-y divide-line" aria-live="polite">
        {TEST_STEPS.map((t, i) => {
          const s = steps[i]!;
          return (
            <li key={t.key} className="flex items-start gap-3 py-3">
              <span className="mt-0.5 shrink-0" aria-hidden>
                {s.status === "ok" ? <CircleCheck className="size-4 text-live" />
                  : s.status === "error" ? <CircleX className="size-4 text-alarm" />
                    : s.status === "running" ? <LoaderCircle className="size-4 animate-spin text-think" />
                      : <span className="m-1 block size-2 rounded-full border border-bone-3" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <code className="font-mono text-[13px] text-bone">{t.label}</code>
                  <span className="truncate text-[13px] text-bone-3">{t.hint}</span>
                  <span className="sr-only">{{ idle: "bekliyor", running: "çalışıyor", ok: "başarılı", error: "başarısız" }[s.status]}</span>
                </div>
                {s.detail && (
                  <p className={cn("mt-1 font-mono text-xs leading-relaxed break-words", s.status === "error" ? "text-alarm" : "text-bone-2")}>{s.detail}</p>
                )}
              </div>
              <span className="shrink-0 font-mono text-xs text-bone-3 tabular-nums">{s.ms !== undefined ? fmtMs(s.ms) : ""}</span>
            </li>
          );
        })}
      </ol>
      {failed && (
        <p className="mt-3 text-sm leading-relaxed text-bone-2">
          Yerel geliştirmede yönlendirici çalışmıyorsa genel uç nokta ile deneyin: adresin sonuna{" "}
          <code className="font-mono text-[0.9em] break-all text-bone">?endpoint={PUBLIC_ENDPOINT}</code> ekleyin.
        </p>
      )}
    </section>
  );
}

function licenceOf(instructions?: string): string {
  const m = instructions?.match(/PolyForm [A-Za-z]+ \d+\.\d+\.\d+/);
  if (m) return m[0];
  return instructions && /noncommercial/i.test(instructions) ? "Ticari olmayan" : "—";
}

/** the server facts, once (they used to sit on the overview and in the status bar) */
function ServerFacts() {
  const server = useStore(s => s.server);
  const tools = useStore(s => s.tools.length);
  const endpoint = useStore(s => s.endpoint);
  const mode = useStore(s => s.mode);
  const rows: [string, ReactNode][] = [
    ["Sunucu", server && <>{server.name} <span className="text-bone-3">{server.version}</span></>],
    ["Protokol", server?.protocolVersion],
    ["Araç", server && tools],
    ["Uç nokta", endpoint],
    ["Lisans", server && licenceOf(server.instructions)],
  ];
  return (
    <section aria-labelledby="facts-title">
      <h3 id="facts-title" className="text-lg font-bold tracking-[-0.01em] text-bone">Sunucu</h3>
      <dl className="mt-3 text-sm" aria-label="Sunucu yetenekleri">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <dt className="shrink-0 text-bone-2">{k}</dt>
            <dd className="min-w-0 text-right font-mono text-[13px] break-all text-bone">{v ?? <Skeleton className="h-4 w-20" />}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-bone-2">Kip</dt>
          {/* dot + plain text: the live badge tint falls under 4.5:1 on the page */}
          <dd className="flex items-center gap-2 text-bone"><StatusDot tone={mode === "live" ? "live" : "think"} />{mode === "live" ? "canlı /mcp" : "kayıtlı yanıtlar"}</dd>
        </div>
      </dl>
    </section>
  );
}

function LicenceCard() {
  return (
    <section aria-labelledby="licence-title" className="surface overflow-hidden p-5 sm:p-6">
      <div aria-hidden className="absolute inset-y-0 left-0 w-1 bg-signal" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-ink" aria-hidden>
          <ShieldAlert className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 id="licence-title" className="text-lg font-bold tracking-[-0.01em] text-bone">Yalnızca ticari olmayan kullanım</h3>
            <Badge tone="signal">PolyForm Noncommercial 1.0.0 + ek şartlar</Badge>
          </div>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-bone-2">
            AstroCom Stylist'in stilleri, rehberleri, şablonları ve kiti kişisel, eğitim ve ticari olmayan işler içindir.
            Şunlar lisansa <strong className="font-semibold text-bone">dahil değildir</strong>:
          </p>
          <ul className="grid gap-x-6 gap-y-1.5 text-sm text-bone-2 sm:grid-cols-2">
            {["Gelir getiren YouTube, Instagram, TikTok vb. hesaplar için içerik", "Sponsorluk ve ücretli tanıtım", "Stillerin, şablonların veya kitin satışı", "Yeniden paketleyip dağıtma"].map(t => (
              <li key={t} className="flex items-start gap-2"><span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-signal" />{t}</li>
            ))}
          </ul>
          <p className="max-w-[65ch] text-sm leading-relaxed text-bone-2">
            Lisanssız ticari kullanım telif hakkı ihlalidir ve hukuki ve cezai sorumluluk doğurabilir (FSEK md. 71).
            Ticari lisans ve ücretli ortaklık için:
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <a href={`mailto:${LICENCE_EMAIL}`} className="inline-flex items-center gap-1.5 font-semibold break-all text-signal-ink underline decoration-signal/40 underline-offset-4 hover:decoration-signal">
              {LICENCE_EMAIL} <ArrowRight className="size-3.5 shrink-0" aria-hidden />
            </a>
            <a href={`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer noopener" className="text-bone-2 underline-offset-4 hover:text-bone hover:underline">
              Lisans metni
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Connect() {
  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <SectionHeading title="AstroCom Stylist'i Claude'a ekleyin" className="mb-0">
        Kurulacak paket yok, anahtar yok. Uç noktayı Claude'a verin; stiller, rehberler, sesler ve kit sohbetinizde araç olarak görünür.
      </SectionHeading>

      <div className="flex flex-col gap-5">
        <AddToClaude />
        <OtherClients />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
        <ConnectionTest />
        <ServerFacts />
      </div>

      <LicenceCard />
    </div>
  );
}
