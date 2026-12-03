import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import BoardTable from "@/components/BoardTable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "공지사항",
  description:
    "오토바이보험넷 공지사항, 월별 오토바이보험료 비교견적 안내, 카드 무이자 할부 및 제도 변경 안내.",
};

export default async function NoticeListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const isAdmin = await isAdminAuthenticated();

  const posts = await prisma.post.findMany({
    where: {
      boardType: "NOTICE",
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
      basePath="/support/notice"
      boardTitle="공지사항"
      boardDescription="오토바이보험넷의 주요 소식과 월별 보험료 안내를 확인하세요. (작성: 관리자 전용)"
      posts={posts}
      searchQuery={trimmed}
      rightAction={
        isAdmin ? (
          <Link
            href="/admin?tab=posts&board=NOTICE"
            className="px-4 py-2 rounded-xl bg-[#0F294A] text-white text-sm font-bold hover:bg-slate-800"
          >
            관리자 글쓰기
          </Link>
        ) : null
      }
    />
  );
}

