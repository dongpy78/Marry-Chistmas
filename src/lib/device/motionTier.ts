"use client";

import { useSyncExternalStore } from "react";

/**
 * Motion Tier (ANIMATION_SPEC.md §2) — nguồn duy nhất quyết định mức hiệu ứng.
 * Server và lần render đầu luôn là "lite" để không lệch hydration;
 * sau khi mount, tier được xác định thật và có thể bị FrameBudget hạ cấp.
 */
export type MotionTier = "full" | "lite" | "reduced";

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let tier: MotionTier = "lite";
let initialized = false;
let downgraded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function detect(): MotionTier {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  if (downgraded) return "lite";
  const nav = navigator as NavigatorExtras;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  if (cores <= 4 || memory <= 4 || nav.connection?.saveData) return "lite";
  return "full";
}

function init() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  tier = detect();
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", () => {
    tier = detect();
    emit();
  });
}

export function getMotionTier(): MotionTier {
  init();
  return tier;
}

/** FrameBudget gọi khi FPS thấp kéo dài. Chỉ hạ full → lite, không bao giờ nâng lại. */
export function downgradeMotionTier() {
  if (tier !== "full") return;
  downgraded = true;
  tier = "lite";
  emit();
}

function subscribe(listener: () => void) {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMotionTier(): MotionTier {
  return useSyncExternalStore(subscribe, getMotionTier, () => "lite");
}

export const tierValue = <T>(t: MotionTier, values: Record<MotionTier, T>): T => values[t];
