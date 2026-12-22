"use client";

import { downgradeMotionTier, getMotionTier } from "./motionTier";

/**
 * Đo FPS thực tế từ vòng lặp tuyết (luôn chạy).
 * - 2 giây đầu: trung bình < 45fps ⇒ hạ xuống lite.
 * - Sau đó: trung bình trượt < 40fps liên tục 3 giây ⇒ hạ xuống lite.
 * Frame quá dài (> 250ms, thường do tab ẩn hoặc máy ngủ) bị bỏ qua.
 */
let elapsed = 0;
let frames = 0;
let warmupDone = false;
let lowFor = 0;
let ema = 60;

export function reportFrame(rawDt: number) {
  if (rawDt <= 0 || rawDt > 0.25) return;
  if (getMotionTier() !== "full") return;

  const fps = 1 / rawDt;
  ema = ema * 0.92 + fps * 0.08;

  if (!warmupDone) {
    elapsed += rawDt;
    frames += 1;
    if (elapsed >= 2) {
      warmupDone = true;
      if (frames / elapsed < 45) downgradeMotionTier();
    }
    return;
  }

  if (ema < 40) {
    lowFor += rawDt;
    if (lowFor >= 3) downgradeMotionTier();
  } else {
    lowFor = 0;
  }
}
