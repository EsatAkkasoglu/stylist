import { describe, expect, it } from "vitest";
import { fibonacciSphere, visibleTint } from "./geometry";

describe("fibonacciSphere", () => {
  it("returns exactly n points, all on the unit sphere", () => {
    for (const n of [1, 7, 100, 257]) {
      const p = fibonacciSphere(n);
      expect(p.length).toBe(n * 3);
      for (let i = 0; i < n; i++) {
        const len = Math.hypot(p[i * 3] ?? 0, p[i * 3 + 1] ?? 0, p[i * 3 + 2] ?? 0);
        expect(len).toBeCloseTo(1, 5);
      }
    }
  });

  it("handles zero and spreads points (no duplicates)", () => {
    expect(fibonacciSphere(0).length).toBe(0);
    const p = fibonacciSphere(100);
    let min = Infinity;
    for (let i = 0; i < 100; i++) for (let j = i + 1; j < 100; j++) {
      min = Math.min(min, Math.hypot((p[i * 3] ?? 0) - (p[j * 3] ?? 0), (p[i * 3 + 1] ?? 0) - (p[j * 3 + 1] ?? 0), (p[i * 3 + 2] ?? 0) - (p[j * 3 + 2] ?? 0)));
    }
    expect(min).toBeGreaterThan(0.15);
  });
});

describe("visibleTint", () => {
  it("keeps light colours and lifts dark ones without changing hue", () => {
    expect(visibleTint("#ff5b1f")).toBe("#FF5B1F");
    expect(visibleTint("#000000")).toBe("#8C8C8C");
    expect(visibleTint("#15171A")).not.toBe("#15171A");
    expect(visibleTint("nope")).toBe("#A79F92");
  });
});
