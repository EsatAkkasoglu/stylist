// Motion tokens (DESIGN.md). Springs for interaction, one expo curve for timed fades.
import type { Transition } from "motion/react";

export const spring = {
  snappy: { type: "spring", stiffness: 500, damping: 32, mass: 0.8 } as Transition,
  soft: { type: "spring", stiffness: 260, damping: 28 } as Transition,
  drift: { type: "spring", stiffness: 90, damping: 20 } as Transition,
};
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const dur = { micro: 0.12, state: 0.22, panel: 0.36, scene: 0.64 };

/** spatial view transition: comes forward on z (scale + y), no blur */
export const viewVariants = {
  initial: { opacity: 0, y: 12, scale: 0.985 },
  animate: { opacity: 1, y: 0, scale: 1 },
};

/** stagger children by 40 ms */
export const listVariants = { animate: { transition: { staggerChildren: 0.04 } } };
export const itemVariants = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0, transition: spring.soft } };
