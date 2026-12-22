"use client";

import { animate, motionValue } from "motion/react";

/**
 * Lớp sáng toàn màn hình. Giới hạn cứng opacity ≤ 0.35 để không chói khi xem
 * trong phòng tối (DESIGN_SYSTEM.md §2.5).
 * Ánh sáng tỏa tròn từ một điểm (mặc định giữa màn hình) thay vì phủ đều,
 * để không làm bầu trời xanh đêm bị "bạc" thành xám.
 */
export const FLASH_MAX = 0.35;
export const flashOpacity = motionValue(0);
export const flashColor = motionValue("rgb(255,214,150)");
/** Tâm vùng sáng, % theo màn hình. */
export const flashX = motionValue(50);
export const flashY = motionValue(50);

export function flash(
  o: {
    peak?: number;
    inDur?: number;
    hold?: number;
    outDur?: number;
    color?: string;
    /** Tâm vùng sáng (px, theo viewport). */
    origin?: { x: number; y: number };
  } = {},
) {
  const peak = Math.min(o.peak ?? 0.3, FLASH_MAX);
  if (o.color) flashColor.set(o.color);
  if (o.origin && typeof window !== "undefined") {
    flashX.set((o.origin.x / window.innerWidth) * 100);
    flashY.set((o.origin.y / window.innerHeight) * 100);
  } else {
    flashX.set(50);
    flashY.set(50);
  }
  const inDur = o.inDur ?? 0.35;
  const hold = o.hold ?? 0.1;
  const outDur = o.outDur ?? 0.9;
  const total = inDur + hold + outDur;
  return animate(flashOpacity, [flashOpacity.get(), peak, peak, 0], {
    duration: total,
    times: [0, inDur / total, (inDur + hold) / total, 1],
    ease: "easeInOut",
  });
}
