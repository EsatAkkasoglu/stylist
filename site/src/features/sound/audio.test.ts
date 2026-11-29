import { describe, expect, it } from "vitest";
import { cleanTitle, creditNote, cueJson, extractPeaks, fmtDb, fmtHz, onsetOf, roleLabel, seededPeaks } from "./audio";

describe("sound helpers", () => {
  it("extracts normalised peaks per bin", () => {
    const d = new Float32Array([0, 0.5, -1, 0.25, 0.1, -0.2, 0, 0]);
    extractPeaks(d, 4).forEach((v, i) => expect(v).toBeCloseTo([0.5, 1, 0.2, 0][i]!, 6));   // float32 samples
    expect(extractPeaks(new Float32Array(10), 3)).toEqual([0, 0, 0]);
    expect(extractPeaks(new Float32Array(0), 2)).toEqual([0, 0]);
    expect(extractPeaks(new Float32Array([0.5, 0.5, 0.5]), 6)).toHaveLength(6);   // more bins than samples
  });

  it("classifies onset like the router", () => {
    expect(onsetOf(2.9)).toBe("sharp");
    expect(onsetOf(20)).toBe("soft");
    expect(onsetOf(149.9)).toBe("soft");
    expect(onsetOf(150)).toBe("swell");
  });

  it("seeds placeholder bars deterministically", () => {
    const a = seededPeaks("ov_edb778d9", 40, "sharp");
    expect(a).toEqual(seededPeaks("ov_edb778d9", 40, "sharp"));
    expect(a).not.toEqual(seededPeaks("ov_81ded092", 40, "sharp"));
    expect(a.every(v => v > 0 && v <= 1)).toBe(true);
  });

  it("formats labels, credit and cue", () => {
    expect(roleLabel("FOLEY/PAPER")).toBe("Kâğıt");
    expect(roleLabel("WHATEVER")).toBe("WHATEVER");
    expect(creditNote({ license: "cc0", attribution: "x" })).toBe("atıf gerekmez");
    expect(creditNote({ license: "cc-by", attribution: "\"Punch\" by A" })).toBe("\"Punch\" by A");
    expect(JSON.parse(cueJson({ role: "IMPACT/HIT", url: "/sfx_library/files/a.mp3" }))).toEqual({ t: 0, role: "IMPACT/HIT", file: "/sfx_library/files/a.mp3" });
    expect(JSON.parse(cueJson({ role: "IMPACT/HIT", url: "/sfx_library/files/a.mp3" }, "https://stylist-bay.vercel.app/mcp")).file).toBe("https://stylist-bay.vercel.app/sfx_library/files/a.mp3");
    expect(JSON.parse(cueJson({ role: "MISC", url: "https://cdn.example/b.mp3" }, "https://stylist-bay.vercel.app/mcp")).file).toBe("https://cdn.example/b.mp3");
    expect(fmtDb(2)).toBe("+2 dB");
    expect(fmtDb(-3)).toBe("−3 dB");
    expect(fmtHz(1897)).toBe("1.9 kHz");
    expect(fmtHz(640)).toBe("640 Hz");
  });

  it("cleans file-name titles", () => {
    expect(cleanTitle("Ratchet (ratchet1.wav)")).toBe("Ratchet");
    expect(cleanTitle("SpringBoing.wav")).toBe("SpringBoing");
    expect(cleanTitle("winch pull metal slide rattle.flac")).toBe("winch pull metal slide rattle");
    expect(cleanTitle("door_slam_01.WAV")).toBe("door slam 01");
    expect(cleanTitle("Revolver Chamber Spin (Ratchet Sound)")).toBe("Revolver Chamber Spin (Ratchet Sound)");
    expect(cleanTitle(".wav")).toBe(".wav");
  });
});
