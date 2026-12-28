import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStaticPostById, getStaticPosts } from "@/lib/gas-client";
import AdminDeletePostButton from "@/components/AdminDeletePostButton";
import PostContent from "@/components/PostContent";
import PostDateText from "@/components/PostDateText";
import { buildPostJsonLd, buildPostMetadata } from "@/lib/seo";
import { ArrowLeft, Calendar, Eye, User } from "lucide-react";

export function generateStaticParams() {
  return getStaticPosts("INFO").map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = getStaticPostById(Number(id), "INFO");
  if (!post) return { title: "오토바이보험정보" };

  return buildPostMetadata(post, { folder: "info", boardName: "오토바이보험정보" });
}

export default async function InfoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = getStaticPostById(Number(id), "INFO");
  if (!post || post.boardType !== "INFO") notFound();

  const jsonLd = buildPostJsonLd(post, { folder: "info", boardName: "오토바이보험정보" });

  return (
    <div className="space-y-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-3">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E6EEFB] text-[#00388C] text-xs font-bold">
            오토바이보험정보
          </span>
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

        <div className="p-6 min-h-[200px]">
          <PostContent content={post.content} />
        </div>
      </article>

      <div className="flex justify-between items-center">
        <Link
          href="/support/info"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:border-[#00388C] hover:text-[#00388C]"
        >
          <ArrowLeft className="w-4 h-4" /> 목록으로
        </Link>
        <AdminDeletePostButton postId={post.id} boardType="INFO" redirectTo="/support/info" />
      </div>
    </div>
  );
}
