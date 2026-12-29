"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, BookOpen, HelpCircle } from "lucide-react";
import {
  PostRecord,
  fetchBoardPosts,
  getStaticPostById,
} from "@/lib/gas-client";
import PostDateText from "@/components/PostDateText";

interface HomeBoardSectionProps {
  initialNotices: PostRecord[];
  initialQnas: PostRecord[];
  initialInfos: PostRecord[];
}

export default function HomeBoardSection({
  initialNotices,
  initialQnas,
  initialInfos,
}: HomeBoardSectionProps) {
  const [notices, setNotices] = useState<PostRecord[]>(initialNotices);
  const [qnas, setQnas] = useState<PostRecord[]>(initialQnas);
  const [infos, setInfos] = useState<PostRecord[]>(initialInfos);

  useEffect(() => {
    Promise.all([
      fetchBoardPosts("NOTICE"),
      fetchBoardPosts("QNA"),
      fetchBoardPosts("INFO"),
    ])
      .then(([n, q, i]) => {
        setNotices(n.slice(0, 5));
        setQnas(q.slice(0, 5));
        setInfos(i.slice(0, 5));
      })
      .catch(() => {
        // fallback to initial static lists
      });
  }, []);

  const getPostHref = (post: PostRecord, folder: "notice" | "qna" | "info") => {
    const isStatic = Boolean(getStaticPostById(post.id, post.boardType));
    return isStatic
      ? `/support/${folder}/${post.id}`
      : `/support/${folder}?postId=${post.id}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 공지사항 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Bell className="w-4.5 h-4.5 text-[#00388C]" />
              <h2 className="font-extrabold text-[#001C54]">공지사항</h2>
            </div>
            <Link
              href="/support/notice"
              className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
            >
              더보기 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 mt-2 flex-1">
            {notices.map((post) => (
              <li key={post.id} className="py-2.5">
                <Link
                  href={getPostHref(post, "notice")}
                  className="flex items-center justify-between gap-2 group"
                >
                  <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                    {post.title}
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    <PostDateText date={post.createdAt} hideYearForPublic />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 질문과답변 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4.5 h-4.5 text-[#00388C]" />
              <h2 className="font-extrabold text-[#001C54]">질문과답변 (Q&amp;A)</h2>
            </div>
            <Link
              href="/support/qna"
              className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
            >
              더보기 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 mt-2 flex-1">
            {qnas.map((post) => (
              <li key={post.id} className="py-2.5">
                <Link
                  href={getPostHref(post, "qna")}
                  className="flex items-center justify-between gap-2 group"
                >
                  <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                    {post.title}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      post.answer
                        ? "bg-[#E6EEFB] text-[#00388C]"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {post.answer ? "답변완료" : "대기중"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 오토바이보험정보 */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-[#00388C]" />
              <h2 className="font-extrabold text-[#001C54]">오토바이보험정보</h2>
            </div>
            <Link
              href="/support/info"
              className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
            >
              더보기 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 mt-2 flex-1">
            {infos.map((post) => (
              <li key={post.id} className="py-2.5">
                <Link
                  href={getPostHref(post, "info")}
                  className="flex items-center justify-between gap-2 group"
                >
                  <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                    {post.title}
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    <PostDateText date={post.createdAt} hideYearForPublic />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

