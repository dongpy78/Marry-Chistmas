import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

/**
 * Chỉ dùng khi chạy dev: cho phép mở trang từ điện thoại trong cùng mạng Wi-Fi
 * (http://<IP-máy-tính>:3000). Next chặn tài nguyên dev từ origin lạ nếu không khai báo.
 * Chỉ lấy địa chỉ IPv4 nội bộ của chính máy này; không ảnh hưởng bản build.
 */
function lanHosts(): string[] {
  const out: string[] = [];
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) {
      if (a.family === "IPv4" && !a.internal) out.push(a.address);
    }
  }
  return out;
}

/**
 * Quyền riêng tư (IMPLEMENTATION_PLAN.md §6):
 * - X-Robots-Tag: hạn chế lập chỉ mục kể cả khi bot bỏ qua thẻ meta.
 * - Không gửi Referer ra ngoài; tắt camera, mic và vị trí.
 */
const privacyHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Ẩn nút công cụ dev của Next (góc trái dưới) để xem thử trên điện thoại giống bản thật.
  devIndicators: false,
  allowedDevOrigins: process.env.NODE_ENV === "development" ? lanHosts() : [],
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: privacyHeaders }];
  },
};

export default nextConfig;
