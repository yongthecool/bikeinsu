import Link from "next/link";
import { SITE_INFO } from "@/lib/constants";
import { Phone, Printer, Mail, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0B1E38] text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {/* 상단 링크 및 연락처 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1D63ED] flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold text-white">{SITE_INFO.name}</div>
              <div className="text-xs text-slate-400">{SITE_INFO.fullName}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Link href="/quote/bike" className="hover:text-white transition-colors">
              오토바이보험 비교견적
            </Link>
            <Link href="/plate-confirm" className="hover:text-white transition-colors">
              번호확정요청
            </Link>
            <Link href="/quote/car" className="hover:text-white transition-colors">
              자동차보험 비교견적
            </Link>
            <Link href="/support/qna" className="hover:text-white transition-colors">
              질문과답변
            </Link>
            <Link href="/support/penalty" className="hover:text-white transition-colors">
              미가입과태료계산기
            </Link>
            <Link href="/support/agent" className="hover:text-white transition-colors">
              보험판매인조회
            </Link>
          </div>
        </div>

        {/* 회사 필수 표기 정보 */}
        <div className="pt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs sm:text-sm leading-relaxed">
          <div className="lg:col-span-2 space-y-1.5 text-slate-400">
            <p className="text-white font-semibold">
              사이트명 : {SITE_INFO.fullName}
            </p>
            <p>
              사업자번호 : {SITE_INFO.businessNumber} &nbsp;|&nbsp; 대리점등록번호({SITE_INFO.agencyNumber}) &nbsp;|&nbsp; 주소 : {SITE_INFO.address}
            </p>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                연락처 : <strong className="text-white">{SITE_INFO.phone}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Printer className="w-3.5 h-3.5 text-sky-400" />
                팩스접수 : {SITE_INFO.fax}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                이메일접수 : {SITE_INFO.email}
              </span>
            </p>
            <p className="pt-2 text-amber-300/90 font-medium">
              {SITE_INFO.legalNotice}
            </p>
          </div>

          <div className="lg:text-right flex flex-col lg:items-end justify-between gap-3">
            <div className="inline-flex flex-col lg:items-end bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3">
              <span className="text-xs text-slate-400">실시간 보험비교 상담센터</span>
              <a
                href={`tel:${SITE_INFO.phone}`}
                className="text-2xl font-extrabold text-amber-400 tracking-tight mt-0.5"
              >
                {SITE_INFO.phone}
              </a>
              <span className="text-[11px] text-slate-400 mt-0.5">
                평일 09:00 ~ 18:00 (카톡 24시간 접수)
              </span>
            </div>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} {SITE_INFO.name} (www.bikeinsu.net). All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

