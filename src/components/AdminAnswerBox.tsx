"use client";

import { useState, useEffect } from "react";
import { answerBoardPost, getStoredAdminAuth } from "@/lib/gas-client";
import { MessageSquareReply, CheckCircle2 } from "lucide-react";

interface AdminAnswerBoxProps {
  postId: number;
  initialAnswer: string | null;
}

export default function AdminAnswerBox({ postId, initialAnswer }: AdminAnswerBoxProps) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [answer, setAnswer] = useState(initialAnswer || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setIsAdmin(Boolean(getStoredAdminAuth()));
  }, []);

  if (!isAdmin) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getStoredAdminAuth();
    if (!auth) return;
    setSaving(true);
    setSaved(false);
    try {
      await answerBoardPost(postId, answer, auth);
      setSaved(true);
    } catch (err) {
      alert(err instanceof Error ? err.message : "저장 중 오류가 발생했습니다.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="rounded-2xl bg-[#001C54] text-white p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-extrabold text-sm text-slate-100">
          <MessageSquareReply className="w-4 h-4 text-[#EB3300]" />
          관리자 전용 답변 작성 / 수정
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-300 font-bold">
            <CheckCircle2 className="w-4 h-4" /> 저장되었습니다
          </span>
        )}
      </div>

      <textarea
        rows={5}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="고객님 질문에 대한 공식 답변을 입력하세요."
        className="w-full rounded-xl bg-white/10 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-300 outline-none focus:border-white"
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#001C54] font-extrabold text-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {saving ? "저장 중..." : initialAnswer ? "답변 수정 저장" : "답변 등록하기"}
        </button>
      </div>
    </form>
  );
}
