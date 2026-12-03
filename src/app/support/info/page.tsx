import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import BoardTable from "@/components/BoardTable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "오토바이보험정보",
  description:
    "오토바이 등록절차, 폐지절차, 사고 시 대처안내, 배기량별 보험 기준 등 유익한 이륜차 보험 정보를 제공합니다.",
};

export default async function InfoListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const isAdmin = await isAdminAuthenticated();

  const posts = await prisma.post.findMany({
    where: {
      boardType: "INFO",
      ...(trimmed
        ? {
            OR: [
              { title: { contains: trimmed } },
              { content: { contains: trimmed } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <BoardTable
      basePath="/support/info"
      boardTitle="오토바이보험정보"
      boardDescription="오토바이 등록·폐지 절차, 보상절차, 사고 대처법 등 꼭 알아두어야 할 보험 정보를 제공합니다. (작성: 관리자 전용)"
      posts={posts}
      searchQuery={trimmed}
      rightAction={
        isAdmin ? (
          <Link
            href="/admin?tab=posts&board=INFO"
            className="px-4 py-2 rounded-xl bg-[#0F294A] text-white text-sm font-bold hover:bg-slate-800"
          >
            관리자 글쓰기
          </Link>
        ) : null
      }
    />
  );
}

