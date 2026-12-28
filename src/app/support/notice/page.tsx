import type { Metadata } from "next";
import { getStaticPosts } from "@/lib/gas-client";
import { buildPageMetadata } from "@/lib/seo";
import BoardClient from "@/components/BoardClient";

export const metadata: Metadata = buildPageMetadata({
  title: "공지사항",
  description:
    "오토바이보험넷 공지사항, 월별 오토바이보험료 비교견적 안내, 카드 무이자 할부 및 제도 변경 안내.",
  pathname: "/support/notice/",
});

export default function NoticeListPage() {
  const posts = getStaticPosts("NOTICE");
  return (
    <BoardClient
      boardType="NOTICE"
      basePath="/support/notice"
      boardTitle="공지사항"
      boardDescription="오토바이보험넷의 주요 소식과 월별 보험료 안내를 확인하세요. (작성: 관리자 전용)"
      initialPosts={posts}
    />
  );
}
