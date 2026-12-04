"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PenLine, X, ShieldAlert, RefreshCw } from "lucide-react";

interface SpamChallenge {
  question: string;
  a: number;
  b: number;
  ts: number;
  token: string;
}

export default function QnaWriteButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState(""); // 허니팟
  const [spamAnswer, setSpamAnswer] = useState("");
  const [challenge, setChallenge] = useState<SpamChallenge | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadChallenge = async () => {
    try {
      const res = await fetch("/api/spam-challenge");
      const data = await res.json();
      setChallenge(data);
      setSpamAnswer("");
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (open) {
      loadChallenge();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!challenge) {
      setErrorMsg("스팸방지 문제를 불러오는 중입니다.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardType: "QNA",
          authorName,
          password,
          title,
          content,
          website,
          spamA: challenge.a,
          spamB: challenge.b,
          spamTs: challenge.ts,
          spamToken: challenge.token,
          spamAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "등록 중 오류가 발생했습니다.");
        loadChallenge();
        return;
      }

      setOpen(false);
      setAuthorName("");
      setPassword("");
      setTitle("");
      setContent("");
      setSpamAnswer("");
      router.refresh();
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00388C] hover:bg-[#001C54] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
      >
        <PenLine className="w-4 h-4" />
        질문 작성하기
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0F294A] px-5 py-4 text-white flex items-center justify-between">
              <h3 className="font-extrabold text-base">질문과답변 (Q&amp;A) 글쓰기</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {errorMsg && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {errorMsg}
                </div>
              )}

              {/* 허니팟 (봇 차단용 숨김 필드) */}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    작성자 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="홍길동 또는 홍**"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    삭제용 비밀번호 (선택)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="4자리 이상"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
                  />
                </div>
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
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
                  placeholder="구체적인 상황(배기량, 용도, 등록 여부 등)을 적어주시면 더 정확한 답변을 받으실 수 있습니다."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1D63ED]"
                  required
                />
              </div>

              {/* 스팸방지 계산 */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1 text-[#0F294A]">
                    <ShieldAlert className="w-4 h-4 text-[#1D63ED]" />
                    스팸방지 확인 <span className="text-rose-500">*</span>
                  </span>
                  <button
                    type="button"
                    onClick={loadChallenge}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-[#1D63ED]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> 새로고침
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-extrabold text-sm text-[#0F294A] select-none">
                    {challenge ? challenge.question : "불러오는 중..."}
                  </span>
                  <input
                    type="number"
                    value={spamAnswer}
                    onChange={(e) => setSpamAnswer(e.target.value)}
                    placeholder="정답 입력"
                    className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold outline-none focus:border-[#1D63ED]"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-[#1D63ED] hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
                >
                  {loading ? "등록 중..." : "질문 등록"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

