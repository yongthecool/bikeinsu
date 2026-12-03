"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareReply, CheckCircle2 } from "lucide-react";

interface AdminAnswerBoxProps {
  postId: number;
  initialAnswer: string | null;
}

export default function AdminAnswerBox({ postId, initialAnswer }: AdminAnswerBoxProps) {
  const router = useRouter();
  const [answer, setAnswer] = useState(initialAnswer || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-slate-900 text-white p-5 space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-extrabold text-sm text-amber-300">
          <MessageSquareReply className="w-4 h-4" />
          관리자 전용 답변 작성 / 수정
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" /> 저장되었습니다
          </span>
        )}
      </div>

      <textarea
        rows={5}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="고객님 질문에 대한 공식 답변을 입력하세요."
        className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-amber-400"
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-colors disabled:opacity-60 cursor-pointer"
        >
          {saving ? "저장 중..." : initialAnswer ? "답변 수정 저장" : "답변 등록하기"}
        </button>
      </div>
    </form>
  );
}

