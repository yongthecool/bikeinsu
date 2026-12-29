"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AdminAuth,
  PostRecord,
  adminDeleteQuote,
  adminFetchAllQuotes,
  adminUpdateQuoteStatus,
  createBoardPost,
  deleteBoardPost,
  updateBoardPost,
  fetchBoardPosts,
  getStoredAdminAuth,
  setStoredAdminAuth,
  verifyAdminLogin,
  answerBoardPost,
} from "@/lib/gas-client";
import { ShieldCheck, LogOut, Trash2, Plus, RefreshCw, MessageSquareReply, Calculator, Pencil, X, Activity } from "lucide-react";
import AdminRateCalculator from "@/components/AdminRateCalculator";
import AdminVisitLogs from "@/components/AdminVisitLogs";
import RichPostEditor from "@/components/RichPostEditor";
import { RateLookupInput } from "@/lib/rates";

export default function AdminPage() {
  const [auth, setAuth] = useState<AdminAuth | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginId, setLoginId] = useState("admin");
  const [loginPw, setLoginPw] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<"bike" | "car" | "posts" | "calc" | "visits">("bike");
  const [calcInput, setCalcInput] = useState<Partial<RateLookupInput> | null>(null);
  const [calcCustomerLabel, setCalcCustomerLabel] = useState("");
  const [bikeQuotes, setBikeQuotes] = useState<Array<Record<string, string | number>>>([]);
  const [carQuotes, setCarQuotes] = useState<Array<Record<string, string | number>>>([]);
  const [boardFilter, setBoardFilter] = useState<"NOTICE" | "QNA" | "INFO">("QNA");
  const [posts, setPosts] = useState<PostRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const [newBoardType, setNewBoardType] = useState<"NOTICE" | "INFO" | "QNA">("NOTICE");
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editingPost, setEditingPost] = useState<PostRecord | null>(null);
  const [savingPost, setSavingPost] = useState(false);
  const [postMsg, setPostMsg] = useState("");

  const [answeringId, setAnsweringId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState("");

  const fetchDashboardData = useCallback(
    async (currentAuth: AdminAuth) => {
      setLoading(true);
      try {
        const [quoteData, postList] = await Promise.all([
          adminFetchAllQuotes(currentAuth).catch(() => ({ bikeQuotes: [], carQuotes: [] })),
          fetchBoardPosts(boardFilter),
        ]);
        setBikeQuotes(quoteData.bikeQuotes);
        setCarQuotes(quoteData.carQuotes);
        setPosts(postList);
      } finally {
        setLoading(false);
      }
    },
    [boardFilter]
  );

  useEffect(() => {
    const saved = getStoredAdminAuth();
    setAuth(saved);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (auth) {
      fetchDashboardData(auth);
    }
  }, [auth, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const candidate = { id: loginId.trim(), password: loginPw };
    try {
      const ok = await verifyAdminLogin(candidate);
      if (!ok) {
        setLoginError("관리자 아이디 또는 비밀번호가 올바르지 않습니다.");
        return;
      }
      setStoredAdminAuth(candidate);
      setAuth(candidate);
      setLoginPw("");
    } catch {
      setLoginError("로그인 확인 중 오류가 발생했습니다.");
    }
  };

  const handleLogout = () => {
    setStoredAdminAuth(null);
    setAuth(null);
  };

  const handleUpdateStatus = async (type: "bike" | "car", id: string | number, status: string) => {
    if (!auth) return;
    await adminUpdateQuoteStatus(type, id, status, auth);
    if (type === "bike") {
      setBikeQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    } else {
      setCarQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    }
  };

  const handleDeleteQuote = async (type: "bike" | "car", id: string | number) => {
    if (!auth || !confirm("이 견적 신청 내역을 삭제하시겠습니까?")) return;
    await adminDeleteQuote(type, id, auth);
    if (type === "bike") {
      setBikeQuotes((prev) => prev.filter((q) => q.id !== id));
    } else {
      setCarQuotes((prev) => prev.filter((q) => q.id !== id));
    }
  };

  const handleStartEditPost = (post: PostRecord) => {
    setEditingPost(post);
    setNewBoardType(post.boardType);
    setNewTitle(post.title);
    setNewContent(post.content);
    setPostMsg("");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCancelEditPost = () => {
    setEditingPost(null);
    setNewBoardType(boardFilter === "INFO" ? "INFO" : "NOTICE");
    setNewTitle("");
    setNewContent("");
    setPostMsg("");
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setPostMsg("");
    const cleanedContent = newContent.trim();
    if (!cleanedContent || cleanedContent === "<br>" || cleanedContent === "<p><br></p>") {
      setPostMsg("본문 내용 또는 이미지를 입력해 주세요.");
      return;
    }
    if (cleanedContent.length > 48000) {
      setPostMsg("본문 용량이 Google Sheets 저장 한도를 초과했습니다. 이미지 수를 줄여 주세요.");
      return;
    }
    setSavingPost(true);
    try {
      if (editingPost) {
        await updateBoardPost(
          editingPost,
          {
            boardType: newBoardType,
            title: newTitle.trim(),
            content: cleanedContent,
          },
          auth
        );
        setEditingPost(null);
        setNewTitle("");
        setNewContent("");
        setPostMsg("게시글이 정상 수정되었습니다.");
      } else {
        await createBoardPost(
          {
            boardType: newBoardType,
            title: newTitle.trim(),
            content: cleanedContent,
            authorName: "관리자",
          },
          auth
        );
        setNewTitle("");
        setNewContent("");
        setPostMsg("게시글이 정상 등록되었습니다.");
      }
      setBoardFilter(newBoardType);
      fetchDashboardData(auth);
    } catch (err) {
      setPostMsg(err instanceof Error ? err.message : "저장 실패");
    } finally {
      setSavingPost(false);
    }
  };

  const handleSaveAnswer = async (id: number) => {
    if (!auth) return;
    try {
      await answerBoardPost(id, answerText.trim(), auth);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, answer: answerText.trim() || null } : p
        )
      );
      setAnsweringId(null);
      setAnswerText("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "답변 저장 실패");
    }
  };

  const handleDeletePost = async (post: PostRecord) => {
    if (!auth || !confirm("이 게시글을 삭제하시겠습니까?")) return;
    try {
      await deleteBoardPost(post.id, auth, post.boardType);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "삭제 실패");
    }
  };

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-slate-500">
        관리자 인증 상태를 확인하는 중...
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-[#001C54] px-6 py-5 text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#EB3300]" />
            <div>
              <h1 className="text-lg font-extrabold">오토바이보험넷 관리자 로그인</h1>
              <p className="text-xs text-slate-300">견적신청 관리 · 게시판 작성 및 Q&amp;A 답변</p>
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
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#00388C]"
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
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#00388C]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#00388C] hover:bg-[#001C54] text-white font-extrabold text-sm cursor-pointer transition-colors"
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
      <div className="bg-[#001C54] text-white rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold">오토바이보험넷 관리자 대시보드</h1>
          <p className="text-xs text-slate-300 mt-1">
            GitHub Pages + Google Sheets 무료 백엔드 연동 중 (견적 최대 100건 자동보관 · 자정 자동 상담완료)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchDashboardData(auth)}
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

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("bike")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "bike"
              ? "bg-[#001C54] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#00388C]"
          }`}
        >
          오토바이 견적신청 ({bikeQuotes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("car")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "car"
              ? "bg-[#001C54] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#00388C]"
          }`}
        >
          자동차 견적신청 ({carQuotes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "posts"
              ? "bg-[#001C54] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#00388C]"
          }`}
        >
          게시판 관리 (공지·정보·Q&amp;A)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("calc")}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "calc"
              ? "bg-[#00388C] text-white"
              : "bg-white border border-[#00388C]/40 text-[#00388C] hover:bg-[#F0F4FA]"
          }`}
        >
          <Calculator className="w-4 h-4" />
          보험료 산출 (실명 비교)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("visits")}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
            activeTab === "visits"
              ? "bg-[#001C54] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-[#00388C]"
          }`}
        >
          <Activity className="w-4 h-4" />
          방문자 로그
        </button>
      </div>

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
                <th className="py-3 px-3 text-center">실명견적</th>
                <th className="py-3 px-3 text-center">삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bikeQuotes.map((q) => (
                <tr key={String(q.id)} className="hover:bg-slate-50">
                  <td className="py-3 px-3 whitespace-nowrap text-slate-500">
                    {String(q.createdAt || "").slice(0, 10)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{String(q.customerName || "")}</div>
                    <div className="text-xs text-[#00388C] font-semibold">{String(q.phone || "")}</div>
                  </td>
                  <td className="py-3 px-3">{String(q.birthDate || "")}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{String(q.displacement || "")}</div>
                    <div className="text-xs text-slate-500">{String(q.usageType || "")}</div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    {String(q.ageLimit)} / {String(q.driverLimit)} / {String(q.discountGrade)} / 경력 {String(q.career)}
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 max-w-xs">{String(q.memo || "-")}</td>
                  <td className="py-3 px-3">
                    <select
                      value={String(q.status || "견적요청")}
                      onChange={(e) => handleUpdateStatus("bike", q.id, e.target.value)}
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
                      onClick={() => {
                        setCalcInput({
                          birthDate: String(q.birthDate || "810123"),
                          displacement: String(q.displacement || ""),
                          usageType: String(q.usageType || ""),
                          discountGrade: String(q.discountGrade || ""),
                          career: String(q.career || ""),
                          ageLimit: String(q.ageLimit || ""),
                          driverLimit: String(q.driverLimit || ""),
                          propertyDamage: String(q.propertyDamage || ""),
                          violationDiscount: String(q.violation || "").includes("할인"),
                        });
                        setCalcCustomerLabel(`${String(q.customerName || "")} (${String(q.phone || "")})`);
                        setActiveTab("calc");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#E6EEFB] hover:bg-[#00388C] text-[#00388C] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      견적조회
                    </button>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteQuote("bike", q.id)}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {bikeQuotes.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    접수된 오토바이 견적 신청이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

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
                <tr key={String(q.id)} className="hover:bg-slate-50">
                  <td className="py-3 px-3 whitespace-nowrap text-slate-500">
                    {String(q.createdAt || "").slice(0, 10)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{String(q.customerName || "")}</div>
                    <div className="text-xs text-[#00388C] font-semibold">{String(q.phone || "")}</div>
                  </td>
                  <td className="py-3 px-3">{String(q.birthDate || "")}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">{String(q.carModel || "-")}</div>
                    <div className="text-xs text-slate-500">{String(q.carNumber || "")}</div>
                  </td>
                  <td className="py-3 px-3">{String(q.expiryDate || "-")}</td>
                  <td className="py-3 px-3 text-xs max-w-xs">{String(q.memo || "-")}</td>
                  <td className="py-3 px-3">
                    <select
                      value={String(q.status || "견적요청")}
                      onChange={(e) => handleUpdateStatus("car", q.id, e.target.value)}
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
                      onClick={() => handleDeleteQuote("car", q.id)}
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

      {activeTab === "posts" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 좌측 75%(9/12): 넓은 에디터 영역 */}
          <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#001C54] flex items-center gap-1.5">
                {editingPost ? (
                  <>
                    <Pencil className="w-4 h-4 text-[#EB3300]" />
                    기존 게시글 수정 중
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-[#00388C]" />
                    공지사항 / 오토바이보험정보 글 작성
                  </>
                )}
              </h2>
              {editingPost && (
                <button
                  type="button"
                  onClick={handleCancelEditPost}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  수정 취소
                </button>
              )}
            </div>

            {postMsg && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700">
                {postMsg}
              </div>
            )}

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">게시판 선택</label>
                  <select
                    value={newBoardType}
                    onChange={(e) => setNewBoardType(e.target.value as "NOTICE" | "INFO" | "QNA")}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                  >
                    <option value="NOTICE">공지사항</option>
                    <option value="INFO">오토바이보험정보</option>
                    {editingPost && <option value="QNA">질문과답변</option>}
                  </select>
                </div>
                <div className="sm:col-span-9">
                  <label className="block text-xs font-bold text-slate-700 mb-1">제목</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="게시글 제목을 입력하세요"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#00388C]"
                    required
                  />
                </div>
              </div>
              <RichPostEditor value={newContent} onChange={setNewContent} />
              <div className="flex items-center justify-end gap-2 pt-1">
                {editingPost && (
                  <button
                    type="button"
                    onClick={handleCancelEditPost}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold cursor-pointer"
                  >
                    취소
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingPost}
                  className="px-8 py-2.5 rounded-xl bg-[#001C54] hover:bg-[#00388C] text-white text-sm font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {savingPost
                    ? "저장 중..."
                    : editingPost
                      ? "수정 내용 저장"
                      : "게시글 등록"}
                </button>
              </div>
            </form>
          </div>

          {/* 우측 25%(3/12): 게시글 목록 (수정·답변·삭제) */}
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {(["QNA", "NOTICE", "INFO"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBoardFilter(type)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                      boardFilter === type
                        ? "bg-[#001C54] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {type === "QNA" ? "Q&A" : type === "NOTICE" ? "공지" : "보험정보"}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-slate-500">총 {posts.length}건 · 클릭하여 수정</div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto pr-1">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className={`py-2.5 space-y-1.5 ${
                    editingPost?.id === post.id ? "bg-[#F0F4FA] -mx-2 px-2 rounded-lg" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {post.boardType === "QNA" && (
                          <span
                            className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              post.answer
                                ? "bg-[#E6EEFB] text-[#00388C]"
                                : "bg-[#FFF1ED] text-[#EB3300]"
                            }`}
                          >
                            {post.answer ? "완료" : "대기"}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleStartEditPost(post)}
                          className="text-left text-xs font-bold text-slate-800 hover:text-[#00388C] line-clamp-2 cursor-pointer"
                        >
                          {post.title}
                        </button>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {post.authorName} · {post.createdAt.slice(0, 10)}
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditPost(post)}
                        title="수정"
                        className="p-1 text-[#00388C] hover:bg-[#E6EEFB] rounded cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {post.boardType === "QNA" && (
                        <button
                          type="button"
                          onClick={() => {
                            setAnsweringId(answeringId === post.id ? null : post.id);
                            setAnswerText(post.answer || "");
                          }}
                          title="답변"
                          className="p-1 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                        >
                          <MessageSquareReply className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post)}
                        title="삭제"
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {answeringId === post.id && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
                      <p className="text-xs text-slate-600 whitespace-pre-wrap">{post.content}</p>
                      <textarea
                        rows={3}
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="관리자 답변을 입력하세요"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#00388C]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAnsweringId(null)}
                          className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAnswer(post.id)}
                          className="px-3 py-1 rounded-lg bg-[#001C54] text-white text-xs font-bold cursor-pointer"
                        >
                          답변 저장
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {activeTab === "calc" && (
        <AdminRateCalculator
          initialInput={calcInput}
          customerLabel={calcCustomerLabel}
          onReset={() => {
            setCalcInput(null);
            setCalcCustomerLabel("");
          }}
        />
      )}
      {activeTab === "visits" && <AdminVisitLogs auth={auth} />}
    </div>
  );
}
