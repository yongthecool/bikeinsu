import type { Metadata } from "next";
import { SITE_INFO } from "@/lib/constants";
import type { PostRecord } from "@/lib/gas-client";
import { stripHtmlForMeta } from "@/components/PostContent";

export const CANONICAL_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL || SITE_INFO.domain
).replace(/\/$/, "");

export const SITE_DISPLAY_NAME = "오토바이보험비교견적 오토바이보험넷";
export const OG_IMAGE_PATH = "/images/og-bikeinsu.jpg";
export const OG_IMAGE_URL = `${CANONICAL_ORIGIN}${OG_IMAGE_PATH}`;

export function buildCanonicalUrl(pathname: string): string {
  const clean = pathname.trim();
  if (!clean || clean === "/") return `${CANONICAL_ORIGIN}/`;
  const withLeading = clean.startsWith("/") ? clean : `/${clean}`;
  const withTrailing = withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
  return `${CANONICAL_ORIGIN}${withTrailing}`;
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  pathname: string;
}): Metadata {
  const canonical = buildCanonicalUrl(options.pathname);
  const fullTitle = `${options.title} | ${SITE_DISPLAY_NAME}`;
  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE_DISPLAY_NAME,
      title: fullTitle,
      description: options.description,
      url: canonical,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function buildPostMetadata(
  post: PostRecord,
  options: { folder: "notice" | "info" | "qna"; boardName: string }
): Metadata {
  const canonical = buildCanonicalUrl(`/support/${options.folder}/${post.id}/`);
  const description =
    stripHtmlForMeta(post.content, 120) ||
    `${post.title} - ${SITE_DISPLAY_NAME} ${options.boardName}`;
  const pageTitle = `${post.title} - ${options.boardName}`;
  const ogTitle = `${post.title} | ${SITE_DISPLAY_NAME}`;

  return {
    title: pageTitle,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      siteName: SITE_DISPLAY_NAME,
      title: ogTitle,
      description,
      url: canonical,
      publishedTime: post.createdAt,
      modifiedTime: post.answeredAt || post.createdAt,
      images: [
        {
          url: OG_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function buildPostJsonLd(
  post: PostRecord,
  options: { folder: "notice" | "info" | "qna"; boardName: string }
) {
  const homeUrl = buildCanonicalUrl("/");
  const listUrl = buildCanonicalUrl(`/support/${options.folder}/`);
  const postUrl = buildCanonicalUrl(`/support/${options.folder}/${post.id}/`);
  const description = stripHtmlForMeta(post.content, 120) || post.title;
  const bodyPlain = stripHtmlForMeta(post.content, 1000);

  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "오토바이보험비교견적",
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: options.boardName,
        item: listUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: postUrl,
      },
    ],
  };

  const article = {
    "@type": "Article",
    headline: post.title,
    description,
    image: [OG_IMAGE_URL],
    datePublished: post.createdAt,
    dateModified: post.answeredAt || post.createdAt,
    author: {
      "@type": "Person",
      name: post.authorName || "관리자",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_DISPLAY_NAME,
      url: homeUrl,
      logo: {
        "@type": "ImageObject",
        url: OG_IMAGE_URL,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
  };

  if (options.folder === "qna") {
    const qaPage: Record<string, unknown> = {
      "@type": "QAPage",
      mainEntity: {
        "@type": "Question",
        name: post.title,
        text: bodyPlain,
        dateCreated: post.createdAt,
        author: {
          "@type": "Person",
          name: post.authorName || "고객",
        },
        answerCount: post.answer ? 1 : 0,
        ...(post.answer
          ? {
              acceptedAnswer: {
                "@type": "Answer",
                text: stripHtmlForMeta(post.answer, 1000),
                dateCreated: post.answeredAt || post.createdAt,
                author: {
                  "@type": "Organization",
                  name: SITE_DISPLAY_NAME,
                },
              },
            }
          : {}),
      },
    };
    return {
      "@context": "https://schema.org",
      "@graph": [breadcrumb, article, qaPage],
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb, article],
  };
}
