import type { Metadata } from "next";
import { getStaticPosts } from "@/lib/gas-client";
import { buildPageMetadata } from "@/lib/seo";
import BoardClient from "@/components/BoardClient";

export const metadata: Metadata = buildPageMetadata({
  title: "질문과답변 (Q&A)",
  description:
    "오토바이보험 가입, 차대번호 등록, 유상운송, 과태료 등 궁금한 점을 질문하시면 오토바이보험넷 전문 관리자가 답변해 드립니다.",
  pathname: "/support/qna/",
});

export default function QnaListPage() {
  const posts = getStaticPosts("QNA");
  return (
    <BoardClient
      boardType="QNA"
      basePath="/support/qna"
      boardTitle="질문과답변 (Q&A)"
      boardDescription="스팸방지 확인 후 누구나 질문하실 수 있으며, 답변은 오토바이보험넷 관리자가 신속히 등록해 드립니다."
      initialPosts={posts}
    />
  );
}
