"use client";

import { MessageCircle, Phone } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export default function FloatingKakao() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      <a
        href={`tel:${SITE_INFO.phone}`}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#001C54] hover:bg-[#00388C] text-white shadow-lg border border-white/15 transition-colors text-xs sm:text-sm font-bold"
        aria-label="전화상담 연결"
      >
        <Phone className="w-4 h-4 text-[#EB3300]" />
        <span className="hidden sm:inline">{SITE_INFO.phone}</span>
      </a>

      <a
        href={SITE_INFO.kakaoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 text-[#001C54] shadow-lg border border-slate-300 transition-colors"
        aria-label="카카오톡 상담 신청"
      >
        <span className="w-6 h-6 rounded-full bg-[#FEE500] flex items-center justify-center shrink-0">
          <MessageCircle className="w-3.5 h-3.5 text-[#191919] fill-[#191919]" />
        </span>
        <span className="font-extrabold text-xs sm:text-sm">카톡상담신청</span>
      </a>
    </div>
  );
}
