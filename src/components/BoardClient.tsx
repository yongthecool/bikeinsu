"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  PostRecord,
  fetchBoardPosts,
  createBoardPost,
  answerBoardPost,
  deleteBoardPost,
  getStoredAdminAuth,
  getStaticPostById,
} from "@/lib/gas-client";
import {
  Search,
  PenLine,
  X,
  ShieldAlert,
  RefreshCw,
  MessageSquareCheck,
  Trash2,
  Calendar,
  User,
  ArrowLeft,
} from "lucide-react";
import PostContent from "@/components/PostContent";

interface BoardClientProps {
  boardType: "NOTICE" | "QNA" | "INFO";
  basePath: string;
  boardTitle: string;
  boardDescription: string;
  initialPosts: PostRecord[];
}

export default function BoardClient({
  boardType,
  basePath,
  boardTitle,
  boardDescription,
  initialPosts,
}: BoardClientProps) {
  const [posts, setPosts] = useState<PostRecord[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedLivePost, setSelectedLivePost] = useState<PostRecord | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const PAGE_SIZE = 15;

  // Q&A 작성 모달 상태
  const [writeOpen, setWriteOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [spamA, setSpamA] = useState(3);
  const [spamB, setSpamB] = useState(4);
  const [spamAnswer, setSpamAnswer] = useState("");
  const [writeError, setWriteError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 실시간 게시글 내 관리자 답변 상태
  const [answerDraft, setAnswerDraft] = useState("");
  const [savingAnswer, setSavingAnswer] = useState(false);

  const isQna = boardType === "QNA";
  const hideYearForPublic = boardType === "QNA" || boardType === "INFO";
  const formatDisplayDate = (iso: string) => {
    const ymd = String(iso || "").slice(0, 10);
    return hideYearForPublic && !isAdmin ? ymd.slice(5, 10) : ymd;
  };

  const refreshChallenge = () => {
    setSpamA(Math.floor(Math.random() * 9) + 1);
    setSpamB(Math.floor(Math.random() * 9) + 1);
    setSpamAnswer("");
  };

  useEffect(() => {
    setIsAdmin(Boolean(getStoredAdminAuth()));
    fetchBoardPosts(boardType).then((merged) => {
      setPosts(merged);
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const postIdParam = Number(params.get("postId"));
        if (postIdParam) {
          const found = merged.find((p) => p.id === postIdParam);
          if (found) {
            setSelectedLivePost(found);
            setAnswerDraft(found.answer || "");
          }
        }
      }
    });
  }, [boardType]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
    );
  }, [posts, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPosts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPosts.slice(start, start + PAGE_SIZE);
  }, [filteredPosts, safePage]);

  const handleOpenWrite = () => {
    refreshChallenge();
    setWriteError("");
    setWriteOpen(true);
  };

  const handleSubmitQna = async (e: React.FormEvent) => {
    e.preventDefault();
    setWriteError("");

    if (website.trim() !== "") {
      setWriteError("스팸으로 감지되었습니다.");
      return;
    }
    if (Number(spamAnswer) !== spamA + spamB) {
      setWriteError("스팸방지 계산 정답이 올바르지 않습니다.");
      refreshChallenge();
      return;
    }

    setSubmitting(true);
    try {
      const created = await createBoardPost(
        {
          boardType: "QNA",
          authorName: authorName.trim(),
          title: title.trim(),
          content: content.trim(),
        },
        getStoredAdminAuth()
      );
      setPosts((prev) => [created, ...prev]);
      setWriteOpen(false);
      setAuthorName("");
      setTitle("");
      setContent("");
    } catch (err) {
      setWriteError(err instanceof Error ? err.message : "등록 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getStoredAdminAuth();
    if (!selectedLivePost || !auth) return;
    setSavingAnswer(true);
    try {
      await answerBoardPost(selectedLivePost.id, answerDraft.trim(), auth);
      const updated: PostRecord = {
        ...selectedLivePost,
        answer: answerDraft.trim() || null,
        answeredAt: answerDraft.trim() ? new Date().toISOString() : null,
      };
      setSelectedLivePost(updated);
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "답변 저장 실패");
    } finally {
      setSavingAnswer(false);
    }
  };

  const handleDeleteLivePost = async (id: number) => {
    const auth = getStoredAdminAuth();
    if (!auth) return;
    if (!confirm("이 게시글을 정말 삭제하시겠습니까?")) return;
    try {
      await deleteBoardPost(id, auth, boardType);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setSelectedLivePost(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "삭제 실패");
    }
  };

  const handleCloseLivePost = () => {
    setSelectedLivePost(null);
    if (typeof window !== "undefined" && window.location.search.includes("postId=")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("postId");
      window.history.replaceState({}, "", url.pathname + url.search);
    }
  };

  if (selectedLivePost) {
    const boardLabel =
      boardType === "NOTICE"
        ? "공지사항"
        : boardType === "INFO"
          ? "오토바이보험정보"
          : "질문과답변";

    return (
      <div className="space-y-5">
        <article className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 space-y-3">
            <div className="flex items-center gap-2">
              {isQna ? (
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                    selectedLivePost.answer
                      ? "bg-[#E6EEFB] text-[#00388C]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {selectedLivePost.answer ? "답변완료" : "답변대기"}
                </span>
              ) : (
                <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E6EEFB] text-[#00388C] text-xs font-bold">
                  {boardLabel}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#001C54]">
              {selectedLivePost.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> {selectedLivePost.authorName}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />{" "}
                {formatDisplayDate(selectedLivePost.createdAt)}
              </span>
            </div>
          </div>

          <div className="p-6 min-h-[200px]">
            <PostContent content={selectedLivePost.content} />
          </div>

          {selectedLivePost.answer && (
            <div className="mx-6 mb-6 rounded-2xl bg-[#F0F4FA] border border-[#00388C]/20 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#00388C]">
                  <MessageSquareCheck className="w-5 h-5" />
                  오토바이보험넷 관리자 답변
                </div>
                {selectedLivePost.answeredAt && (
                  <span className="text-xs text-slate-500">
                    {formatDisplayDate(selectedLivePost.answeredAt)}
                  </span>
                )}
              </div>
              <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {selectedLivePost.answer}
              </div>
            </div>
          )}
        </article>

        {isAdmin && isQna && (
          <form
            onSubmit={handleSaveAnswer}
            className="rounded-2xl bg-slate-900 text-white p-5 space-y-3"
          >
            <div className="text-xs font-bold text-slate-300">관리자 답변 작성 / 수정</div>
            <textarea
              rows={4}
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              placeholder="답변 내용을 입력하세요."
              className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-white outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingAnswer}
                className="px-4 py-2 rounded-lg bg-[#00388C] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                {savingAnswer ? "저장 중..." : "답변 저장"}
              </button>
            </div>
          </form>
        )}

        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={handleCloseLivePost}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:border-[#00388C] hover:text-[#00388C] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> 목록으로
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleDeleteLivePost(selectedLivePost.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> 게시글 삭제
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* 상단 바 */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#001C54]">{boardTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{boardDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="제목·내용 검색"
                className="w-48 sm:w-56 rounded-xl border border-slate-300 pl-3 pr-9 py-2 text-sm outline-none focus:border-[#00388C]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {isQna && (
              <button
                type="button"
                onClick={handleOpenWrite}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00388C] hover:bg-[#001C54] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
              >
                <PenLine className="w-4 h-4" />
                질문 작성하기
              </button>
            )}

            {!isQna && isAdmin && (
              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl bg-[#001C54] text-white text-sm font-bold hover:bg-[#00388C]"
              >
                관리자 글쓰기
              </Link>
            )}
          </div>
        </div>

        {/* 모바일 전용 제목 위주 리스트 */}
        <div className="sm:hidden divide-y divide-slate-100">
          {paginatedPosts.map((post) => {
            const isStatic = Boolean(getStaticPostById(post.id, boardType));
            const inner = (
              <>
                <div className="flex items-start gap-2">
                  {isQna && (
                    <span
                      className={`shrink-0 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                        post.answer
                          ? "bg-[#E6EEFB] text-[#00388C]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {post.answer ? "답변완료" : "답변대기"}
                    </span>
                  )}
                  <span className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2">
                    {post.title}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5">
                  <span>{post.authorName}</span>
                  <span>{formatDisplayDate(post.createdAt)}</span>
                </div>
              </>
            );

            return isStatic ? (
              <Link
                key={post.id}
                href={`${basePath}/${post.id}`}
                className="block px-4 py-3.5 active:bg-[#F0F4FA]/70 transition-colors"
              >
                {inner}
              </Link>
            ) : (
              <button
                key={post.id}
                type="button"
                onClick={() => {
                  setSelectedLivePost(post);
                  setAnswerDraft(post.answer || "");
                }}
                className="block w-full text-left px-4 py-3.5 active:bg-[#F0F4FA]/70 transition-colors cursor-pointer"
              >
                {inner}
              </button>
            );
          })}

          {filteredPosts.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-400">
              등록된 게시글이 없습니다.
            </div>
          )}
        </div>

        {/* 데스크톱 게시글 목록 테이블 */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-200">
                <th className="py-3 px-4 w-16 text-center">번호</th>
                {isQna && <th className="py-3 px-3 w-24 text-center">상태</th>}
                <th className="py-3 px-4">제목</th>
                <th className="py-3 px-4 w-28 text-center">작성자</th>
                <th className="py-3 px-4 w-28 text-center">작성일</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPosts.map((post, idx) => {
                const isStatic = Boolean(getStaticPostById(post.id, boardType));
                const rowNumber = filteredPosts.length - ((safePage - 1) * PAGE_SIZE + idx);
                return (
                  <tr key={post.id} className="hover:bg-[#F0F4FA]/60 transition-colors">
                    <td className="py-3.5 px-4 text-center text-xs text-slate-500 font-medium">
                      {rowNumber}
                    </td>
                    {isQna && (
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                            post.answer
                              ? "bg-[#E6EEFB] text-[#00388C]"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {post.answer ? "답변완료" : "답변대기"}
                        </span>
                      </td>
                    )}
                    <td className="py-3.5 px-4">
                      {isStatic ? (
                        <Link
                          href={`${basePath}/${post.id}`}
                          className="font-semibold text-slate-800 hover:text-[#00388C] transition-colors line-clamp-1"
                        >
                          {post.title}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLivePost(post);
                            setAnswerDraft(post.answer || "");
                          }}
                          className="text-left font-semibold text-slate-800 hover:text-[#00388C] transition-colors line-clamp-1 cursor-pointer"
                        >
                          {post.title}
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs text-slate-600">
                      {post.authorName}
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs text-slate-500">
                      {formatDisplayDate(post.createdAt)}
                    </td>
                  </tr>
                );
              })}

              {filteredPosts.length === 0 && (
                <tr>
                  <td colSpan={isQna ? 5 : 4} className="py-12 text-center text-sm text-slate-400">
                    등록된 게시글이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <div className="px-5 py-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, safePage - 1))}
              disabled={safePage <= 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              이전
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - safePage) <= 2
              )
              .map((p, idx, arr) => {
                const prev = arr[idx - 1];
                return (
                  <span key={p} className="inline-flex items-center gap-1.5">
                    {prev && p - prev > 1 && (
                      <span className="px-1 text-xs text-slate-400">...</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setPage(p)}
                      className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        p === safePage
                          ? "bg-[#001C54] text-white"
                          : "border border-slate-200 text-slate-700 hover:bg-[#F0F4FA]"
                      }`}
                    >
                      {p}
                    </button>
                  </span>
                );
              })}
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, safePage + 1))}
              disabled={safePage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              다음
            </button>
          </div>
        )}
      </div>

      {/* Q&A 질문 작성 모달 */}
      {writeOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="bg-[#001C54] px-5 py-4 text-white flex items-center justify-between">
              <h3 className="font-extrabold text-base">질문과답변 (Q&amp;A) 글쓰기</h3>
              <button
                type="button"
                onClick={() => setWriteOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitQna} className="p-5 space-y-4">
              {writeError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {writeError}
                </div>
              )}

              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  작성자 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="홍길동 또는 홍**"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#00388C]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="오토바이보험 관련 궁금한 내용을 입력해 주세요."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#00388C]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  질문 내용 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={5}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="배기량, 용도, 등록 여부 등을 적어주시면 더 정확한 답변을 받으실 수 있습니다."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#00388C]"
                  required
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1 text-[#001C54]">
                    <ShieldAlert className="w-4 h-4 text-[#00388C]" />
                    스팸방지 확인 <span className="text-rose-500">*</span>
                  </span>
                  <button
                    type="button"
                    onClick={refreshChallenge}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-[#00388C]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> 새로고침
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-extrabold text-sm text-[#001C54] select-none">
                    {spamA} + {spamB} = ?
                  </span>
                  <input
                    type="number"
                    value={spamAnswer}
                    onChange={(e) => setSpamAnswer(e.target.value)}
                    placeholder="정답 입력"
                    className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold outline-none focus:border-[#00388C]"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWriteOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-[#00388C] hover:bg-[#001C54] text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "등록 중..." : "질문 등록"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

