import type { Metadata } from "next";
import { getStaticPosts } from "@/lib/gas-client";
import { buildPageMetadata } from "@/lib/seo";
import BoardClient from "@/components/BoardClient";

export const metadata: Metadata = buildPageMetadata({
  title: "오토바이보험정보",
  description:
    "오토바이 등록절차, 폐지절차, 사고 시 대처안내, 배기량별 보험 기준 등 유익한 이륜차 보험 정보를 제공합니다.",
  pathname: "/support/info/",
});

export default function InfoListPage() {
  const posts = getStaticPosts("INFO");
  return (
    <BoardClient
      boardType="INFO"
      basePath="/support/info"
      boardTitle="오토바이보험정보"
      boardDescription="오토바이 등록·폐지 절차, 보상절차, 사고 대처법 등 꼭 알아두어야 할 보험 정보를 제공합니다. (작성: 관리자 전용)"
      initialPosts={posts}
    />
  );
}
