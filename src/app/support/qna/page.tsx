import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import BoardTable from "@/components/BoardTable";
import QnaWriteButton from "@/components/QnaWriteButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "질문과답변 (Q&A)",
  description:
    "오토바이보험 가입, 차대번호 등록, 유상운송, 과태료 등 궁금한 점을 질문하시면 오토바이보험넷 전문 관리자가 답변해 드립니다.",
};

export default async function QnaListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();

  const posts = await prisma.post.findMany({
    where: {
      boardType: "QNA",
      ...(trimmed
        ? {
            OR: [
              { title: { contains: trimmed } },
              { content: { contains: trimmed } },
              { authorName: { contains: trimmed } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <BoardTable
      basePath="/support/qna"
      boardTitle="질문과답변 (Q&A)"
      boardDescription="스팸방지 확인 후 누구나 질문하실 수 있으며, 답변은 오토바이보험넷 관리자가 신속히 등록해 드립니다."
      posts={posts}
      isQna
      searchQuery={trimmed}
      rightAction={<QnaWriteButton />}
    />
  );
}

