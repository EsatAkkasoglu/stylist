// Join class names; later utilities win over conflicting earlier ones (so a caller's "w-20" beats a kit's "w-full").
// The theme's custom scales are registered so tailwind-merge doesn't mistake them for colours.
import { extendTailwindMerge } from "tailwind-merge";

const merge = extendTailwindMerge({
  extend: { theme: { text: ["2xs"], radius: ["panel"], ease: ["out-expo"], shadow: ["lift"] } },
});

export const cn = (...c: (string | false | null | undefined)[]) => merge(c.filter(Boolean).join(" "));
