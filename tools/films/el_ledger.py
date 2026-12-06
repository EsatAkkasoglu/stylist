"""ElevenLabs narration ledger: every film's voice is generated ONCE (owner's rule; credits are counted).

  python tools/films/el_ledger.py text  films/<slug>                   -> the one-take prompt text + a go/stop verdict
  python tools/films/el_ledger.py start films/<slug> <flow_id> <session_id> <generation_id>   (right after the call)
  python tools/films/el_ledger.py fetch films/<slug> <content_url> <credits>               -> tts_el/take.mp3
  python tools/films/el_ledger.py status films/<slug>  |  python tools/films/el_ledger.py total

Ledger: .previews-work/el_ledger.json {slug: {state: reserved|started|done, text, flow_id, session_id, credits, file}}.
"text" reserves the slug BEFORE any generation. A slug that is reserved/started/done is never generated again: a
started one is recovered by polling its flow (creative_get_flow_run_status), a done one is reused as it is. A flawed
take is fixed in the cut or the subtitles, never by generating again.
Voice: "Esat Akkasoglu - Calm & storytelling" (voice_id myUwgeAYqIEk3FykwNzI), model eleven_v4, generations_count 1."""
import json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LEDGER = ROOT / ".previews-work" / "el_ledger.json"
VOICE, MODEL = "myUwgeAYqIEk3FykwNzI", "eleven_v4"
MAX_WORDS = 95            # ~38 s at the owner's narration pace (150 wpm); the story ends by 40 s


def load() -> dict:
    return json.loads(LEDGER.read_text(encoding="utf-8")) if LEDGER.exists() else {}


def save(d: dict):
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    tmp = LEDGER.with_suffix(".tmp"); tmp.write_text(json.dumps(d, indent=1, ensure_ascii=False), encoding="utf-8"); tmp.replace(LEDGER)


def script_text(film: Path) -> str:
    s = json.loads((film / "script.json").read_text(encoding="utf-8"))
    lines = [L for L in (s["lines"] if isinstance(s, dict) else s) if L.get("en", "").strip()]
    return " ".join(L["en"].strip() for L in sorted(lines, key=lambda L: L.get("start", 0)))


def main(a):
    cmd, d = a[0], load()
    if cmd == "total":
        done = {k: v for k, v in d.items() if v.get("state") == "done"}
        print(json.dumps({"films": len(done), "credits": round(sum(v.get("credits", 0) for v in done.values())),
                          "open": [k for k, v in d.items() if v.get("state") != "done"]})); return
    film = Path(a[1]).resolve(); slug = film.name; e = d.get(slug)
    if cmd == "status": print(json.dumps(e or {"state": "none"})); return
    if cmd == "text":
        if e: print(f"STOP: {slug} already {e['state']} (never generate twice). {json.dumps(e)}"); return
        t = script_text(film)
        bad = [w for w in re.findall(r"\d+", t)] + (["too long"] if len(t.split()) > MAX_WORDS else [])
        if bad: print(f"FIX SCRIPT FIRST (numbers as words, <= {MAX_WORDS} words): {bad}"); sys.exit(2)
        d[slug] = {"state": "reserved", "text": t}; save(d)
        print(f"GO: voice_id={VOICE} model_id={MODEL} generations_count=1\nPROMPT: {t}"); return
    assert e, f"{slug}: run 'text' first"
    if cmd == "start":
        e.update(state="started", flow_id=a[2], session_id=a[3], generation_id=a[4]); save(d); print("ok"); return
    if cmd == "fetch":
        out = film / "tts_el" / "take.mp3"; out.parent.mkdir(exist_ok=True)
        urllib.request.urlretrieve(a[2], out)
        assert out.stat().st_size > 10000, "download too small"
        e.update(state="done", credits=float(a[3]), file=str(out.relative_to(ROOT)).replace("\\", "/")); save(d)
        print(f"ok {out} {out.stat().st_size} bytes"); return
    raise SystemExit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
