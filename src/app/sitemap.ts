import type { MetadataRoute } from "next";
import { SITE_INFO } from "@/lib/constants";
import { getStaticPosts } from "@/lib/gas-client";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || SITE_INFO.domain).replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    "/",
    "/quote/bike/",
    "/plate-confirm/",
    "/quote/car/",
    "/support/qna/",
    "/support/notice/",
    "/support/penalty/",
    "/support/info/",
    "/support/agent/",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1.0 : 0.85,
  }));

  const postRoutes: MetadataRoute.Sitemap = getStaticPosts().map((post) => {
    const folder =
      post.boardType === "NOTICE"
        ? "notice"
        : post.boardType === "INFO"
          ? "info"
          : "qna";
    return {
      url: `${baseUrl}/support/${folder}/${post.id}/`,
      lastModified: new Date(post.createdAt),
      changeFrequency: "weekly",
      priority: 0.75,
    };
  });

  return [...staticRoutes, ...postRoutes];
}
