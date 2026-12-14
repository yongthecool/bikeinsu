import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import AdminAnswerBox from "@/components/AdminAnswerBox";
import AdminDeletePostButton from "@/components/AdminDeletePostButton";
import { ArrowLeft, Calendar, Eye, User, MessageSquareCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return { title: "질문과답변" };
  const post = await prisma.post.findUnique({ where: { id: numericId } });
  if (!post) return { title: "게시글을 찾을 수 없습니다" };

  return {
    title: `${post.title} - 질문과답변`,
    description: post.content.slice(0, 150),
  };
}

export default async function QnaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const post = await prisma.post.findUnique({ where: { id: numericId } });
  if (!post || post.boardType !== "QNA") notFound();

  await prisma.post.update({
    where: { id: numericId },
    data: { views: { increment: 1 } },
  });

  const isAdmin = await isAdminAuthenticated();

  return (
    <div className="space-y-5">
      <article className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                post.answer
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {post.answer ? "답변완료" : "답변대기"}
            </span>
            <span className="text-xs text-slate-400">질문과답변 #{post.id}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {post.authorName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {post.createdAt.toISOString().slice(0, 10)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> 조회 {post.views + 1}
            </span>
          </div>
        </div>

        <div className="p-6 min-h-[160px] text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </div>

        {/* 관리자 답변 영역 */}
        {post.answer && (
          <div className="mx-6 mb-6 rounded-2xl bg-blue-50/70 border border-blue-200 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D63ED]">
                <MessageSquareCheck className="w-5 h-5" />
                오토바이보험넷 관리자 답변
              </div>
              {post.answeredAt && (
                <span className="text-xs text-slate-500">
                  {post.answeredAt.toISOString().slice(0, 10)}
                </span>
              )}
            </div>
            <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
              {post.answer}
            </div>
          </div>
        )}
      </article>

      {/* 관리자 로그인 시 바로 답변 작성/수정 가능 */}
      {isAdmin && <AdminAnswerBox postId={post.id} initialAnswer={post.answer} />}

      <div className="flex justify-between items-center">
        <Link
          href="/support/qna"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:border-[#00388C] hover:text-[#00388C]"
        >
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        {isAdmin && (
          <AdminDeletePostButton postId={post.id} redirectTo="/support/qna" />
        )}
      </div>
    </div>
  );
}

