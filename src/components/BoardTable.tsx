import Link from "next/link";
import { Search } from "lucide-react";

export interface BoardPostRow {
  id: number;
  title: string;
  authorName: string;
  views: number;
  answer: string | null;
  createdAt: Date;
}

interface BoardTableProps {
  basePath: string;
  boardTitle: string;
  boardDescription: string;
  posts: BoardPostRow[];
  isQna?: boolean;
  searchQuery?: string;
  rightAction?: React.ReactNode;
}

export default function BoardTable({
  basePath,
  boardTitle,
  boardDescription,
  posts,
  isQna = false,
  searchQuery = "",
  rightAction,
}: BoardTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* 상단 바 */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F294A]">{boardTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{boardDescription}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form method="GET" action={basePath} className="relative">
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="제목·내용 검색"
              className="w-48 sm:w-56 rounded-xl border border-slate-300 pl-3 pr-9 py-2 text-sm outline-none focus:border-[#1D63ED]"
            />
            <button
              type="submit"
              aria-label="검색"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1D63ED]"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          {rightAction}
        </div>
      </div>

      {/* 게시글 목록 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-200">
              <th className="py-3 px-4 w-16 text-center">번호</th>
              {isQna && <th className="py-3 px-3 w-24 text-center">상태</th>}
              <th className="py-3 px-4">제목</th>
              <th className="py-3 px-4 w-28 text-center">작성자</th>
              <th className="py-3 px-4 w-28 text-center">작성일</th>
              <th className="py-3 px-4 w-20 text-center hidden sm:table-cell">조회</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-blue-50/40 transition-colors">
                <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-medium">
                  {post.id}
                </td>
                {isQna && (
                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        post.answer
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {post.answer ? "답변완료" : "답변대기"}
                    </span>
                  </td>
                )}
                <td className="py-3.5 px-4">
                  <Link
                    href={`${basePath}/${post.id}`}
                    className="font-semibold text-slate-800 hover:text-[#1D63ED] transition-colors line-clamp-1"
                  >
                    {post.title}
                  </Link>
                </td>
                <td className="py-3.5 px-4 text-center text-xs text-slate-600">
                  {post.authorName}
                </td>
                <td className="py-3.5 px-4 text-center text-xs text-slate-500">
                  {post.createdAt.toISOString().slice(0, 10)}
                </td>
                <td className="py-3.5 px-4 text-center text-xs text-slate-400 hidden sm:table-cell">
                  {post.views}
                </td>
              </tr>
            ))}

            {posts.length === 0 && (
              <tr>
                <td
                  colSpan={isQna ? 6 : 5}
                  className="py-12 text-center text-sm text-slate-400"
                >
                  등록된 게시글이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

