// Kurgu view: build_brief (request + style -> production brief) and plan_edit (beats -> shot-by-shot edit in the
// style's own language). Both forms, both runners and the shared style live here, so switching tabs keeps runs and results.
import { useEffect, useState } from "react";
import { SectionHeading, Segmented } from "../../ui";
import { useToolRunner } from "../../state/hooks";
import StylePicker from "./StylePicker";
import BriefPane, { type BriefForm } from "./Brief";
import EditPane from "./Edit";
import { DEFAULT_STYLE, exampleBeats, slugFromHash, WPS, type Beat } from "./logic";

type Mode = "brief" | "edit";

export default function Plan() {
  const [mode, setMode] = useState<Mode>("brief");
  const [style, setStyle] = useState(() => slugFromHash(window.location.hash) ?? DEFAULT_STYLE);
  useEffect(() => {
    const on = () => { const s = slugFromHash(window.location.hash); if (s) setStyle(s); };
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const [brief, setBrief] = useState<BriefForm>({ request: "", duration_s: "", aspect: "16:9", language: "", music: "", mood: "", skill: "" });
  const [beats, setBeats] = useState<Beat[]>(exampleBeats);
  const [wps, setWps] = useState(WPS.default);
  const briefRun = useToolRunner("build_brief");
  const planRun = useToolRunner("plan_edit");

  return (
    <div>
      <SectionHeading title="İstekten çekim listesine">
        İsteğinizi bir stille tek bir üretim brifinde birleştirin, sonra içerik adımlarını o stilin diliyle çekim çekim kurguya çevirin.
      </SectionHeading>

      {/* relative z-20: the style dropdown opens over the form card below */}
      <div className="relative z-20 mb-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-bone" aria-hidden>Araç</span>
            <Segmented
              id="plan-mode"
              label="Araç"
              value={mode}
              onChange={setMode}
              className="h-11 items-center self-start"
              options={[{ value: "brief", label: "Brif" }, { value: "edit", label: "Kurgu planı" }]}
            />
          </div>
          <div className="min-w-0 md:w-full md:max-w-md">
            <StylePicker value={style} onChange={setStyle} />
          </div>
        </div>
      </div>

      <div hidden={mode !== "brief"}>
        <BriefPane values={brief} onChange={setBrief} style={style} runner={briefRun} />
      </div>
      <div hidden={mode !== "edit"}>
        <EditPane beats={beats} onBeats={setBeats} wps={wps} onWps={setWps} style={style} runner={planRun} />
      </div>
    </div>
  );
}
