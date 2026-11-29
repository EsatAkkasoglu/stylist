"""Will each Turkish line fit its cue? Checked before any audio is made.

  python fit.py <work>/src/<slug>/script.json [...]

A Turkish syllable is a vowel, and the Turkish voice speaks about 3.5 syllables a second (measured on the pilot), so
a line fits when syllables <= 3.4 x (until - start - 0.15). dub.py may speed a line up 10% at most, so this keeps a
margin. Prints every line with its budget; exits 1 if any line is over or a field is missing.
"""
import json, sys

RATE, PAD = 3.4, 0.15
VOWELS = set("aeıioöuüâîûAEIİOÖUÜÂÎÛ")
PRESETS = {"narrator", "esat_low", "esat_high", "esat_warm", "female", "female_high", "female_low",
           "default", "deadpan", "nervous", "chirpy", "warm"}


def syllables(s: str) -> int:
    return sum(c in VOWELS for c in s)


def check(path: str) -> int:
    s = json.load(open(path, encoding="utf-8"))
    bad = 0
    if s.get("mode") not in (None, "dub", "original", "skip"):
        print(f"{path}: mode must be dub | original | skip"); return 1
    if s.get("mode") in ("original", "skip"):
        print(f"{s.get('slug')}: {s['mode']} ({s.get('reason', 'no reason given')})"); return 0
    for sp, p in s.get("voices", {}).items():
        if p not in PRESETS: print(f"  voice preset '{p}' for {sp} is not one of {sorted(PRESETS)}"); bad += 1
    prev = -1.0
    for L in s["lines"]:
        miss = [k for k in ("id", "start", "end", "until", "speaker", "tr") if k not in L]
        if miss: print(f"  {L.get('id')}: missing {miss}"); bad += 1; continue
        if L["start"] < prev: print(f"  {L['id']}: starts before the previous line"); bad += 1
        prev = L["start"]
        if any(ch.isdigit() for ch in L["tr"]): print(f"  {L['id']}: write numbers out in words: {L['tr']}"); bad += 1
        if L["speaker"] not in s.get("voices", {}): print(f"  {L['id']}: speaker '{L['speaker']}' has no voice"); bad += 1
        n, budget = syllables(L["tr"]), RATE * max(0.3, L["until"] - L["start"] - PAD)
        over = n > budget
        bad += over
        print(f"  {'OVER' if over else 'ok  '} {L['id']} {n:3d}/{budget:5.1f} syl  {L['tr']}")
    print(f"{s.get('slug')}: {len(s['lines'])} lines, {bad} problem(s)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(max(check(p) for p in sys.argv[1:]))
