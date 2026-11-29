import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("lets the caller override kit sizes", () => {
    expect(cn("w-full h-10 px-3", "w-20")).toBe("h-10 px-3 w-20");
    expect(cn("size-8", false, "size-7")).toBe("size-7");
  });
  it("keeps the custom font size next to a custom colour", () => {
    expect(cn("text-2xs text-bone-3")).toBe("text-2xs text-bone-3");
    expect(cn("text-sm text-bone", "text-[13px]")).toBe("text-bone text-[13px]");
  });
});
