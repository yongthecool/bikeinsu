import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStaticPostById, getStaticPosts } from "@/lib/gas-client";
import AdminAnswerBox from "@/components/AdminAnswerBox";
import AdminDeletePostButton from "@/components/AdminDeletePostButton";
import PostContent from "@/components/PostContent";
import PostDateText from "@/components/PostDateText";
import { buildPostJsonLd, buildPostMetadata } from "@/lib/seo";
import { ArrowLeft, Calendar, Eye, User, MessageSquareCheck } from "lucide-react";

export function generateStaticParams() {
  return getStaticPosts("QNA").map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = getStaticPostById(Number(id), "QNA");
  if (!post) return { title: "질문과답변" };

  return buildPostMetadata(post, { folder: "qna", boardName: "질문과답변" });
}

export default async function QnaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = getStaticPostById(Number(id), "QNA");
  if (!post || post.boardType !== "QNA") notFound();

  const jsonLd = buildPostJsonLd(post, { folder: "qna", boardName: "질문과답변" });

  return (
    <div className="space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                post.answer
                  ? "bg-[#E6EEFB] text-[#00388C]"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {post.answer ? "답변완료" : "답변대기"}
            </span>
            <span className="text-xs text-slate-400">질문과답변 #{post.id}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#001C54]">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {post.authorName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />{" "}
              <PostDateText date={post.createdAt} hideYearForPublic />
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> 조회 {post.views}
            </span>
          </div>
        </div>

        <div className="p-6 min-h-[160px]">
          <PostContent content={post.content} />
        </div>

        {post.answer && (
          <div className="mx-6 mb-6 rounded-2xl bg-[#F0F4FA] border border-[#00388C]/20 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#00388C]">
                <MessageSquareCheck className="w-5 h-5" />
                오토바이보험넷 관리자 답변
              </div>
              {post.answeredAt && (
                <span className="text-xs text-slate-500">
                  <PostDateText date={post.answeredAt} hideYearForPublic />
                </span>
              )}
            </div>
            <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
              {post.answer}
            </div>
          </div>
        )}
      </article>

      <AdminAnswerBox postId={post.id} initialAnswer={post.answer} />

      <div className="flex justify-between items-center">
        <Link
          href="/support/qna"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:border-[#00388C] hover:text-[#00388C]"
        >
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        <AdminDeletePostButton postId={post.id} boardType="QNA" redirectTo="/support/qna" />
      </div>
    </div>
  );
}
