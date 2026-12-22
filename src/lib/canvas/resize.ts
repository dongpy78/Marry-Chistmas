"use client";

/**
 * Đặt kích thước canvas theo kích thước hiển thị × DPR (có giới hạn).
 * Hạ DPR nếu tổng số pixel vượt ngưỡng bộ nhớ canvas của iOS (ANIMATION_SPEC §10).
 */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr: number, opts: { layout?: boolean } = {}) {
  // `layout`: đo kích thước bố cục (clientWidth), không tính transform của tổ tiên.
  // Dùng cho canvas nằm trong lớp đang phóng to (S07: quả cầu phóng 2.6× lúc kéo máy quay ra),
  // nếu không canvas sẽ bị cấp theo kích thước lúc phóng to (vd. 2162² thay vì ~700²).
  const rect = opts.layout ? null : canvas.getBoundingClientRect();
  const w = Math.max(1, rect ? rect.width : canvas.clientWidth);
  const h = Math.max(1, rect ? rect.height : canvas.clientHeight);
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
