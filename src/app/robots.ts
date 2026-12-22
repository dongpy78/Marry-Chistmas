import type { MetadataRoute } from "next";

/** Không cho bot thu thập. Không có sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
