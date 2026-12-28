import type { MetadataRoute } from "next";
import { SITE_INFO } from "@/lib/constants";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || SITE_INFO.domain).replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "Yeti",
        allow: "/",
        disallow: ["/admin/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
