"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Phone, Menu, X, ChevronDown, ShieldCheck, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

const SUPPORT_SUBMENUS = [
  { label: "질문과답변", href: "/support/qna" },
  { label: "공지사항", href: "/support/notice" },
  { label: "미가입과태료계산기", href: "/support/penalty" },
  { label: "오토바이보험정보", href: "/support/info" },
  { label: "보험판매인조회", href: "/support/agent" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* 상단 유틸리티 바 */}
      <div className="bg-[#0F294A] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="font-semibold text-white">오토바이보험비교견적서비스</span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <a href={`tel:${SITE_INFO.phone}`} className="flex items-center gap-1 hover:text-amber-300 transition-colors">
              <Phone className="w-3 h-3 text-amber-400" />
              <strong className="text-amber-300">{SITE_INFO.phone}</strong>
            </a>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline">팩스접수: {SITE_INFO.fax}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/support/penalty" className="hover:text-white transition-colors hidden sm:inline">
              과태료계산기
            </Link>
            <Link href="/support/agent" className="hover:text-white transition-colors hidden sm:inline">
              보험판매인조회
            </Link>
            <Link href="/admin" className="text-slate-400 hover:text-white transition-colors">
              관리자
            </Link>
          </div>
        </div>
      </div>

      {/* 메인 네비게이션 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* 로고 */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F294A] to-[#1D63ED] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F294A] leading-none">
              오토바이<span className="text-[#1D63ED]">보험넷</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 mt-0.5 tracking-wide">
              BIKEINSU.NET · 실시간 비교견적
            </div>
          </div>
        </Link>

        {/* 데스크탑 메뉴 */}
        <nav className="hidden lg:flex items-center gap-1">
          <Link
            href="/quote/bike"
            className={`px-4 py-2.5 rounded-lg text-[15px] font-bold transition-colors ${
              isActive("/quote/bike")
                ? "text-[#1D63ED] bg-blue-50"
                : "text-slate-700 hover:text-[#1D63ED] hover:bg-slate-50"
            }`}
          >
            오토바이보험 비교견적신청
          </Link>
          <Link
            href="/plate-confirm"
            className={`px-4 py-2.5 rounded-lg text-[15px] font-bold transition-colors ${
              isActive("/plate-confirm")
                ? "text-[#1D63ED] bg-blue-50"
                : "text-slate-700 hover:text-[#1D63ED] hover:bg-slate-50"
            }`}
          >
            번호확정요청
          </Link>
          <Link
            href="/quote/car"
            className={`px-4 py-2.5 rounded-lg text-[15px] font-bold transition-colors ${
              isActive("/quote/car")
                ? "text-[#1D63ED] bg-blue-50"
                : "text-slate-700 hover:text-[#1D63ED] hover:bg-slate-50"
            }`}
          >
            자동차보험 비교견적신청
          </Link>

          {/* 고객센터 드롭다운 */}
          <div className="relative group">
            <Link
              href="/support/qna"
              className={`px-4 py-2.5 rounded-lg text-[15px] font-bold transition-colors flex items-center gap-1 ${
                isActive("/support")
                  ? "text-[#1D63ED] bg-blue-50"
                  : "text-slate-700 hover:text-[#1D63ED] hover:bg-slate-50"
              }`}
            >
              고객센터
              <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
              <div className="w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 overflow-hidden">
                {SUPPORT_SUBMENUS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? "bg-blue-50 text-[#1D63ED] font-semibold"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#1D63ED]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* 우측 카톡상담 버튼 + 모바일 메뉴 토글 */}
        <div className="flex items-center gap-2">
          <a
            href={SITE_INFO.kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FEE500] hover:bg-[#F5DC00] text-[#191919] font-bold text-xs sm:text-sm shadow-xs transition-all hover:shadow-sm"
          >
            <MessageCircle className="w-4 h-4 fill-[#191919]" />
            <span>카톡상담</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="메뉴 열기"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* 모바일 드로어 메뉴 */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          <Link
            href="/quote/bike"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg font-bold text-slate-800 hover:bg-blue-50 hover:text-[#1D63ED]"
          >
            오토바이보험 비교견적신청
          </Link>
          <Link
            href="/plate-confirm"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg font-bold text-slate-800 hover:bg-blue-50 hover:text-[#1D63ED]"
          >
            번호확정요청
          </Link>
          <Link
            href="/quote/car"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg font-bold text-slate-800 hover:bg-blue-50 hover:text-[#1D63ED]"
          >
            자동차보험 비교견적신청
          </Link>
          <div className="pt-2 border-t border-slate-100">
            <div className="px-3 py-1 text-xs font-bold text-slate-400">고객센터</div>
            <div className="grid grid-cols-2 gap-1 mt-1">
              {SUPPORT_SUBMENUS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-[#1D63ED]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 px-3">
            <a href={`tel:${SITE_INFO.phone}`} className="font-bold text-[#0F294A]">
              상담전화 {SITE_INFO.phone}
            </a>
            <Link href="/admin" onClick={() => setMobileOpen(false)}>
              관리자 로그인
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

