"use client";

import { Phone } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";
import KakaoTalkIcon from "@/components/KakaoTalkIcon";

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
        className="flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-white hover:bg-slate-50 text-[#001C54] shadow-lg border border-slate-300 transition-colors"
        aria-label="1:1 카카오톡 상담 신청"
      >
        <KakaoTalkIcon className="w-8 h-8" showBadge />
        <div className="leading-tight">
          <div className="text-[10px] font-bold text-slate-500">1:1 실시간</div>
          <div className="font-extrabold text-xs sm:text-sm text-[#001C54]">카카오톡 상담</div>
        </div>
      </a>
    </div>
  );
}
