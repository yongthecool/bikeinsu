"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteBoardPost, getStoredAdminAuth } from "@/lib/gas-client";

interface AdminDeletePostButtonProps {
  postId: number;
  boardType: "NOTICE" | "QNA" | "INFO";
  redirectTo: string;
}

export default function AdminDeletePostButton({
  postId,
  boardType,
  redirectTo,
}: AdminDeletePostButtonProps) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setIsAdmin(Boolean(getStoredAdminAuth()));
  }, []);

  if (!isAdmin) return null;

  const handleDelete = async () => {
    const auth = getStoredAdminAuth();
    if (!auth) return;
    if (!confirm("이 게시글을 정말 삭제하시겠습니까?")) return;

    setDeleting(true);
    try {
      await deleteBoardPost(postId, auth, boardType);
      router.push(redirectTo);
    } catch (err) {
      alert(err instanceof Error ? err.message : "삭제 중 오류가 발생했습니다.");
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
