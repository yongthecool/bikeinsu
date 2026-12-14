"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  LogOut,
  Trash2,
  Plus,
  RefreshCw,
  MessageSquareReply,
  ExternalLink,
} from "lucide-react";

interface BikeQuote {
  id: number;
  customerName: string;
  phone: string;
  birthDate: string;
  displacement: string;
  usageType: string;
  discountGrade: string;
  career: string;
  violation: string;
  ageLimit: string;
  driverLimit: string;
  propertyDamage: string;
  memo: string | null;
  status: string;
  createdAt: string;
}

interface CarQuote {
  id: number;
  customerName: string;
  phone: string;
  birthDate: string;
  carModel: string | null;
  carNumber: string | null;
  expiryDate: string | null;
  memo: string | null;
  status: string;
  createdAt: string;
}

interface PostItem {
  id: number;
  boardType: string;
  title: string;
  authorName: string;
  views: number;
  hasAnswer?: boolean;
  createdAt: string;
}

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [loginId, setLoginId] = useState("admin");
  const [loginPw, setLoginPw] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<"bike" | "car" | "posts">("bike");
  const [bikeQuotes, setBikeQuotes] = useState<BikeQuote[]>([]);
  const [carQuotes, setCarQuotes] = useState<CarQuote[]>([]);
  const [boardFilter, setBoardFilter] = useState<"NOTICE" | "QNA" | "INFO">("QNA");
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(false);

  // 관리자 글쓰기 폼
  const [newBoardType, setNewBoardType] = useState<"NOTICE" | "INFO">("NOTICE");
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [postMsg, setPostMsg] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [bikeRes, carRes, postRes] = await Promise.all([
        fetch("/api/quotes/bike?admin=true"),
        fetch("/api/quotes/car"),
        fetch(`/api/posts?boardType=${boardFilter}&limit=50`),
      ]);
      if (bikeRes.ok) {
        const d = await bikeRes.json();
        setBikeQuotes(d.quotes || []);
      }
      if (carRes.ok) {
        const d = await carRes.json();
        setCarQuotes(d.quotes || []);
      }
      if (postRes.ok) {
        const d = await postRes.json();
        setPosts(d.posts || []);
      }
    } finally {
      setLoading(false);
    }
  }, [boardFilter]);

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => {
        setAuthed(Boolean(d.authenticated));
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (authed) {
      fetchDashboardData();
    }
  }, [authed, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: loginId, password: loginPw }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error || "로그인에 실패했습니다.");
      return;
    }
    setAuthed(true);
    setLoginPw("");
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  };

  const updateBikeStatus = async (id: number, status: string) => {
    await fetch(`/api/quotes/bike/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBikeQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  const deleteBikeQuote = async (id: number) => {
    if (!confirm("이 오토바이 견적 신청 내역을 삭제하시겠습니까?")) return;
    await fetch(`/api/quotes/bike/${id}`, { method: "DELETE" });
    setBikeQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  const updateCarStatus = async (id: number, status: string) => {
    await fetch(`/api/quotes/car/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setCarQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  const deleteCarQuote = async (id: number) => {
    if (!confirm("이 자동차 견적 신청 내역을 삭제하시겠습니까?")) return;
    await fetch(`/api/quotes/car/${id}`, { method: "DELETE" });
    setCarQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostMsg("");
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        boardType: newBoardType,
        title: newTitle,
        content: newContent,
        authorName: "관리자",
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewContent("");
      setPostMsg("게시글이 정상 등록되었습니다.");
      setBoardFilter(newBoardType);
      fetchDashboardData();
    } else {
      const d = await res.json();
      setPostMsg(d.error || "등록 실패");
    }
  };

  const deletePost = async (id: number) => {
    if (!confirm("이 게시글을 삭제하시겠습니까?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-slate-500">
        관리자 인증 상태를 확인하는 중...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-[#0F294A] px-6 py-5 text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <div>
              <h1 className="text-lg font-extrabold">오토바이보험넷 관리자 로그인</h1>
              <p className="text-xs text-sky-200">견적신청 관리 · 게시판 작성 및 Q&amp;A 답변</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">관리자 아이디</label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#1D63ED]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">비밀번호</label>
              <input
                type="password"
                value={loginPw}
                onChange={(e) => setLoginPw(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#1D63ED]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#1D63ED] hover:bg-blue-700 text-white font-extrabold text-sm cursor-pointer"
            >
              로그인
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* 상단 바 */}
      <div className="bg-[#0F294A] text-white rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold">오토바이보험넷 관리자 대시보드</h1>
          <p className="text-xs text-sky-200 mt-1">
            실시간 견적신청 내역 확인, 공지사항/오토바이보험정보 작성 및 Q&amp;A 답변을 관리합니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            새로고침
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            로그아웃
          </button>
        </div>
      </div>

      {/* 탭 메뉴 */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("bike")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "bike"
              ? "bg-[#1D63ED] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#1D63ED]"
          }`}
        >
          오토바이 견적신청 ({bikeQuotes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("car")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "car"
              ? "bg-[#1D63ED] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#1D63ED]"
          }`}
        >
          자동차 견적신청 ({carQuotes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "posts"
              ? "bg-[#1D63ED] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#1D63ED]"
          }`}
        >
          게시판 관리 (공지·정보·Q&amp;A)
        </button>
      </div>

      {/* 탭 1: 오토바이 견적신청 */}
      {activeTab === "bike" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-3">접수일</th>
                <th className="py-3 px-3">고객명 / 연락처</th>
                <th className="py-3 px-3">생년월일</th>
                <th className="py-3 px-3">배기량 / 용도</th>
                <th className="py-3 px-3">가입조건</th>
                <th className="py-3 px-3">상담내용</th>
                <th className="py-3 px-3">상태</th>
                <th className="py-3 px-3 text-center">삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bikeQuotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 whitespace-nowrap text-slate-500">
                    {q.createdAt.slice(0, 10)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{q.customerName}</div>
                    <div className="text-xs text-[#1D63ED] font-semibold">{q.phone}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">{q.birthDate}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{q.displacement}</div>
                    <div className="text-xs text-slate-500">{q.usageType}</div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    {q.ageLimit} / {q.driverLimit} / {q.discountGrade} / 경력 {q.career} / 물적 {q.propertyDamage}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 max-w-xs">
                    {q.memo || "-"}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={q.status}
                      onChange={(e) => updateBikeStatus(q.id, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                    >
                      <option value="견적요청">견적요청</option>
                      <option value="상담중">상담중</option>
                      <option value="상담완료">상담완료</option>
                      <option value="가입완료">가입완료</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => deleteBikeQuote(q.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                      aria-label="삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {bikeQuotes.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    접수된 오토바이 견적 신청이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 탭 2: 자동차 견적신청 */}
      {activeTab === "car" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-3">접수일</th>
                <th className="py-3 px-3">고객명 / 연락처</th>
                <th className="py-3 px-3">생년월일</th>
                <th className="py-3 px-3">차종 / 차량번호</th>
                <th className="py-3 px-3">만기일</th>
                <th className="py-3 px-3">상담내용</th>
                <th className="py-3 px-3">상태</th>
                <th className="py-3 px-3 text-center">삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {carQuotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 whitespace-nowrap text-slate-500">
                    {q.createdAt.slice(0, 10)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{q.customerName}</div>
                    <div className="text-xs text-[#1D63ED] font-semibold">{q.phone}</div>
                  </td>
                  <td className="py-3 px-3">{q.birthDate}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{q.carModel || "-"}</div>
                    <div className="text-xs text-slate-500">{q.carNumber || ""}</div>
                  </td>
                  <td className="py-3 px-3">{q.expiryDate || "-"}</td>
                  <td className="py-3 px-3 text-xs max-w-xs">{q.memo || "-"}</td>
                  <td className="py-3 px-3">
                    <select
                      value={q.status}
                      onChange={(e) => updateCarStatus(q.id, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                    >
                      <option value="견적요청">견적요청</option>
                      <option value="상담중">상담중</option>
                      <option value="상담완료">상담완료</option>
                      <option value="가입완료">가입완료</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => deleteCarQuote(q.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {carQuotes.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    접수된 자동차 견적 신청이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 탭 3: 게시판 관리 */}
      {activeTab === "posts" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 좌측: 관리자 글쓰기 (공지사항 / 오토바이보험정보) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
            <h2 className="text-base font-extrabold text-[#0F294A] flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#1D63ED]" />
              공지사항 / 오토바이보험정보 글 작성
            </h2>

            {postMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700">
                {postMsg}
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">게시판 선택</label>
                <select
                  value={newBoardType}
                  onChange={(e) => setNewBoardType(e.target.value as "NOTICE" | "INFO")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                >
                  <option value="NOTICE">공지사항 (네이버 노출)</option>
                  <option value="INFO">오토바이보험정보 (네이버 노출)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">제목</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="게시글 제목을 입력하세요"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">본문 내용</label>
                <textarea
                  rows={7}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="내용을 입력하세요"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0F294A] hover:bg-slate-800 text-white text-sm font-extrabold cursor-pointer"
              >
                게시글 등록
              </button>
            </form>
          </div>

          {/* 우측: 게시판 목록 및 Q&A 답변 이동 */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {(["QNA", "NOTICE", "INFO"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBoardFilter(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      boardFilter === type
                        ? "bg-[#1D63ED] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {type === "QNA" ? "질문과답변" : type === "NOTICE" ? "공지사항" : "오토바이보험정보"}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500">총 {posts.length}건</span>
            </div>

            <div className="divide-y divide-slate-100">
              {posts.map((post) => {
                const folder =
                  post.boardType === "NOTICE"
                    ? "notice"
                    : post.boardType === "INFO"
                      ? "info"
                      : "qna";
                return (
                  <div key={post.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {post.boardType === "QNA" && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              post.hasAnswer
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {post.hasAnswer ? "답변완료" : "미답변"}
                          </span>
                        )}
                        <Link
                          href={`/support/${folder}/${post.id}`}
                          className="text-sm font-bold text-slate-800 hover:text-[#1D63ED] truncate"
                        >
                          {post.title}
                        </Link>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {post.authorName} · {post.createdAt.slice(0, 10)} · 조회 {post.views}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {post.boardType === "QNA" ? (
                        <Link
                          href={`/support/qna/${post.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#1D63ED] text-xs font-bold hover:bg-blue-100"
                        >
                          <MessageSquareReply className="w-3.5 h-3.5" />
                          답변하기
                        </Link>
                      ) : (
                        <Link
                          href={`/support/${folder}/${post.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          보기
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => deletePost(post.id)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer"
                        aria-label="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

