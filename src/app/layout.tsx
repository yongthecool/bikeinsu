import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingKakao from "@/components/FloatingKakao";
import { SITE_INFO } from "@/lib/constants";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || SITE_INFO.domain),
  title: {
    default: "오토바이보험넷 | 실시간 오토바이보험 비교견적 (1599-0524)",
    template: "%s | 오토바이보험넷",
  },
  description:
    "오토바이보험넷 - 현대해상, DB손해보험, KB손해보험, 삼성화재, 메리츠화재 오토바이보험 실시간 비교견적, 번호확정요청, 미가입과태료계산기, 자동차보험 비교견적 안내. 대표전화 1599-0524",
  keywords: [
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
    siteName: SITE_INFO.name,
    title: "오토바이보험넷 | 실시간 오토바이보험 비교견적",
    description:
      "5대 주요 보험사 오토바이보험 실시간 비교견적 서비스. 빠르고 간편하게 최저가 보험료를 비교하세요. 1599-0524",
    url: SITE_INFO.domain,
  },
  robots: {
    index: true,
    follow: true,
  },
  // 네이버 서치어드바이저 소유 확인 시 아래 verification 값을 등록하세요.
  // verification: { other: { "naver-site-verification": "YOUR_NAVER_TOKEN" } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingKakao />
      </body>
    </html>
  );
}
