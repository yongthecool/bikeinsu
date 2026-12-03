import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_INFO } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_INFO.domain;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/quote/bike",
    "/plate-confirm",
    "/quote/car",
    "/support/qna",
    "/support/notice",
    "/support/penalty",
    "/support/info",
    "/support/agent",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1.0 : 0.8,
  }));

  let postRoutes: MetadataRoute.Sitemap = [];
  try {
    const posts = await prisma.post.findMany({
      where: { isSecret: false },
      select: { id: true, boardType: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 1000,
    });

    postRoutes = posts.map((post) => {
      const folder =
        post.boardType === "NOTICE"
          ? "notice"
          : post.boardType === "INFO"
            ? "info"
            : "qna";
      return {
        url: `${baseUrl}/support/${folder}/${post.id}`,
        lastModified: post.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
      };
    });
  } catch {
    // DB 미초기화 시 정적 경로만 반환
  }

  return [...staticRoutes, ...postRoutes];
}

