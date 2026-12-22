"use client";

/**
 * Đặt kích thước canvas theo kích thước hiển thị × DPR (có giới hạn).
 * Hạ DPR nếu tổng số pixel vượt ngưỡng bộ nhớ canvas của iOS (ANIMATION_SPEC §10).
 */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr: number) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  while (dpr > 1 && w * h * dpr * dpr > 5_000_000) dpr -= 0.25;
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  return { w, h, dpr };
}
