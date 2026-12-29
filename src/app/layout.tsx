import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingKakao from "@/components/FloatingKakao";
import VisitTracker from "@/components/VisitTracker";
import { SITE_INFO } from "@/lib/constants";
import {
  CANONICAL_ORIGIN,
  OG_IMAGE_URL,
  SITE_DISPLAY_NAME,
} from "@/lib/seo";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const siteUrl = CANONICAL_ORIGIN;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "오토바이보험비교견적 | 오토바이보험넷 (1599-0524)",
    template: "%s | 오토바이보험비교견적 오토바이보험넷",
  },
  description:
    "오토바이보험비교견적 오토바이보험넷 - 현대해상, DB손해보험, KB손해보험, 삼성화재, 메리츠화재 오토바이보험 실시간 비교견적, 번호확정요청, 미가입과태료계산기, 자동차보험 비교견적 안내. 대표전화 1599-0524",
  keywords: [
    "오토바이보험비교견적",
    "오토바이보험",
    "오토바이보험 비교견적",
    "이륜차보험",
    "오토바이 책임보험",
    "오토바이보험넷",
    "미가입과태료계산기",
    "오토바이 번호확정",
    "배달 오토바이 보험",
    "유상운송 보험",
    "자동차보험 비교견적",
  ],
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_DISPLAY_NAME,
    title: "오토바이보험비교견적 | 오토바이보험넷 (1599-0524)",
    description:
      "현대·DB·KB·삼성·메리츠 5대 손해보험사 오토바이보험 실시간 비교견적 서비스. 빠르고 간편하게 비교하세요.",
    url: `${siteUrl}/`,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "오토바이보험비교견적 오토바이보험넷 (1599-0524)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "오토바이보험비교견적 | 오토바이보험넷 (1599-0524)",
    description:
      "현대·DB·KB·삼성·메리츠 5대 손해보험사 오토바이보험 실시간 비교견적 서비스.",
    images: [OG_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  // 네이버 서치어드바이저 및 구글 서치콘솔 소유 확인 코드
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
    other: {
      "naver-site-verification":
        process.env.NEXT_PUBLIC_NAVER_VERIFICATION ||
        "39b537d16a1e17f2db86b8f00b26c2842e5f7de1",
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: SITE_DISPLAY_NAME,
      alternateName: [SITE_INFO.name, "오토바이보험비교견적", "bikeinsu.net"],
      url: `${siteUrl}/`,
      inLanguage: "ko-KR",
      description:
        "현대해상, DB손해보험, KB손해보험, 삼성화재, 메리츠화재 5대 손해보험사 오토바이보험 실시간 비교견적 서비스",
    },
    {
      "@type": "InsuranceAgency",
      "@id": `${siteUrl}/#organization`,
      name: SITE_DISPLAY_NAME,
      alternateName: SITE_INFO.name,
      legalName: SITE_INFO.fullName,
      url: `${siteUrl}/`,
      logo: OG_IMAGE_URL,
      image: OG_IMAGE_URL,
      telephone: SITE_INFO.phone,
      email: SITE_INFO.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE_INFO.address,
        addressLocality: "강남구",
        addressRegion: "서울특별시",
        addressCountry: "KR",
      },
      description:
        "현대해상, DB손해보험, KB손해보험, 삼성화재, 메리츠화재 오토바이보험 및 자동차보험 실시간 비교견적 전문 대리점",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F5F7FA] text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Header />
        <VisitTracker />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingKakao />
      </body>
    </html>
  );
}
