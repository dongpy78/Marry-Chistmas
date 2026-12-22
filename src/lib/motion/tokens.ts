/** Token chuyển động (ANIMATION_SPEC.md §1). */
import type { Transition } from "motion/react";

export type Bezier = [number, number, number, number];

export const ease: Record<"cinema" | "dolly" | "softIn" | "lift" | "breath", Bezier> = {
  cinema: [0.22, 1, 0.36, 1],
  dolly: [0.65, 0, 0.35, 1],
  softIn: [0.4, 0, 0.6, 1],
  lift: [0.16, 1, 0.3, 1],
  breath: [0.45, 0, 0.55, 1],
};

export const spring = {
  press: { type: "spring", stiffness: 500, damping: 30, mass: 1 },
  pop: { type: "spring", stiffness: 260, damping: 12, mass: 1 },
  gentle: { type: "spring", stiffness: 120, damping: 20, mass: 1 },
  pendulum: { type: "spring", stiffness: 60, damping: 6, mass: 1.2 },
  ember: { type: "spring", stiffness: 70, damping: 14, mass: 0.8 },
} as const satisfies Record<string, Transition>;

/** Thời lượng tính bằng giây. */
export const dur = {
  micro: 0.15,
  short: 0.35,
  base: 0.7,
  long: 1.2,
  dolly: 3,
  epic: 3.6,
} as const;
