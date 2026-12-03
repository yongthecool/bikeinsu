"use client";

import { MessageCircle, Phone } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export default function FloatingKakao() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      <a
        href={`tel:${SITE_INFO.phone}`}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F294A] hover:bg-[#173B69] text-white shadow-lg transition-all hover:scale-105 text-xs sm:text-sm font-bold"
        aria-label="전화상담 연결"
      >
        <Phone className="w-4 h-4 text-amber-400" />
        <span className="hidden sm:inline">{SITE_INFO.phone}</span>
      </a>

      <a
        href={SITE_INFO.kakaoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-2 px-4 py-3 rounded-full bg-[#FEE500] hover:bg-[#F5DC00] text-[#191919] shadow-xl border border-yellow-400/60 transition-all hover:scale-105"
        aria-label="카카오톡 상담 신청"
      >
        <MessageCircle className="w-5 h-5 fill-[#191919] shrink-0" />
        <span className="font-extrabold text-sm">카톡상담신청</span>
      </a>
    </div>
  );
}

