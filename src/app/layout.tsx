import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond, Dancing_Script } from "next/font/google";
import { giftConfig } from "@/config/gift.config";
import { validateGiftConfig } from "@/config/gift.schema";
import "./globals.css";

// Kiểm tra cấu hình lúc build: cấu hình sai thì dừng build với thông báo tiếng Việt.
const config = validateGiftConfig(giftConfig);

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
  display: "swap",
  preload: false,
});

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-bevietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: config.meta.title,
  description: config.meta.description,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  referrer: "no-referrer",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title: config.meta.title,
    description: config.meta.description,
    type: "website",
    ...(config.meta.ogImage ? { images: [{ url: config.meta.ogImage, width: 1200, height: 630 }] } : {}),
  },
  appleWebApp: { capable: false, statusBarStyle: "black-translucent", title: config.meta.title },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#081525",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${cormorant.variable} ${dancing.variable} ${beVietnam.variable}`}>
      <body>{children}</body>
    </html>
  );
}
