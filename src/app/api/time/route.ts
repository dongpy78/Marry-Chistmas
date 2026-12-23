import { connection } from "next/server";

/**
 * Giờ của máy chủ (Scene 00 — đếm ngược). Trình duyệt chỉ gọi lúc mở trang và khi quay lại tab,
 * để cả đồng hồ điện thoại bị sai vẫn mở quà đúng thời điểm. Không đọc, không lưu gì của người xem.
 */
export async function GET() {
  await connection(); // không prerender: luôn trả giờ tại thời điểm request
  return Response.json(
    { now: Date.now() },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "CDN-Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
      },
    },
  );
}
