import type { Variants } from "motion/react";
import { ease } from "@/lib/motion/tokens";
import type { MotionTier } from "@/lib/device/motionTier";
import type { SceneId } from "@/lib/scene/sceneIds";

/**
 * Ngôn ngữ máy quay giữa các cảnh (ANIMATION_SPEC.md §3.3).
 * Cảnh cũ và cảnh mới chồng lên nhau, nên không có khung hình trống.
 */
export type TransitionKind = "push" | "tiltUp" | "tiltDown" | "focus" | "bloom" | "night" | "fade" | "none";

export function transitionFor(prev: SceneId | null, scene: SceneId, tier: MotionTier, restored: boolean): TransitionKind {
  if (restored || prev === null) return "none";
  if (tier === "reduced") return "fade";
  const key = `${prev}>${scene}`;
  switch (key) {
    case "beginning>gift":
      return "push";
    case "gift>tree":
    case "letter>wish":
      return "tiltUp";
    case "tree>wishes":
      return "tiltDown";
    case "wishes>letter":
      return "focus";
    case "wish>finale":
      return "bloom";
    default:
      return scene === "beginning" ? "night" : "fade";
  }
}

/** Thời lượng chuyển cảnh (giây), dùng cho camera và atmosphere. */
export const TRANSITION_DURATION: Record<TransitionKind, number> = {
  push: 1.4,
  tiltUp: 1.2,
  tiltDown: 1.2,
  focus: 1.3,
  bloom: 0.8,
  night: 1,
  fade: 0.5,
  none: 0,
};

type Custom = { kind: TransitionKind; tier: MotionTier };


export const sceneVariants: Variants = {
  initial: ({ kind }: Custom) => {
    switch (kind) {
      case "push":
        return { opacity: 0, scale: 1.1, y: 0 };
      case "tiltUp":
        return { opacity: 0, y: "-60svh", scale: 1 };
      case "tiltDown":
        return { opacity: 0, y: "50svh", scale: 1 };
      case "focus":
        return { opacity: 0, y: "18svh", scale: 1 };
      case "none":
        return { opacity: 1, y: 0, scale: 1 };
      default:
        return { opacity: 0, y: 0, scale: 1 };
    }
  },
  enter: ({ kind }: Custom) => {
    switch (kind) {
      case "push":
        return {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { delay: 0.55, duration: 1.0, ease: ease.cinema },
        };
      case "tiltUp":
      case "tiltDown":
        return { opacity: 1, y: 0, scale: 1, transition: { duration: 1.2, ease: ease.cinema } };
      case "focus":
        return { opacity: 1, y: 0, scale: 1, transition: { delay: 0.25, duration: 1.1, ease: ease.cinema } };
      case "night":
        return { opacity: 1, y: 0, scale: 1, transition: { delay: 0.9, duration: 0.6 } };
      case "none":
        return { opacity: 1, y: 0, scale: 1, transition: { duration: 0 } };
      default:
        return { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5 } };
    }
  },
  exit: ({ kind }: Custom) => {
    switch (kind) {
      case "push":
        return { opacity: 0, scale: 1.6, transition: { duration: 1.4, ease: ease.dolly } };
      case "tiltUp":
        return { opacity: 0, y: "60svh", transition: { duration: 1.2, ease: ease.cinema } };
      case "tiltDown":
        return { opacity: 0, y: "-50svh", transition: { duration: 1.2, ease: ease.cinema } };
      case "focus":
        return {
          opacity: 0,
          scale: 0.94,
          transition: { duration: 1.3, ease: ease.cinema },
        };
      case "night":
        return { opacity: 0, transition: { duration: 1 } };
      default:
        return { opacity: 0, transition: { duration: 0.5 } };
    }
  },
};
