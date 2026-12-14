"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

interface AdminDeletePostButtonProps {
  postId: number;
  redirectTo: string;
}

export default function AdminDeletePostButton({
  postId,
  redirectTo,
}: AdminDeletePostButtonProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("이 게시글을 정말 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.")) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "삭제 중 오류가 발생했습니다.");
        return;
      }
      router.push(redirectTo);
      router.refresh();
    } catch {
      alert("네트워크 오류가 발생했습니다.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
    >
      <Trash2 className="w-4 h-4" />
      {deleting ? "삭제 중..." : "게시글 삭제"}
    </button>
  );
}

