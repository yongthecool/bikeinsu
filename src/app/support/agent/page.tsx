import type { Metadata } from "next";
import { SITE_INFO } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { ExternalLink, ShieldCheck, Phone, Building2 } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "보험판매인조회",
  description:
    "금융소비자보호법 제16조2에 따른 방문·전화권유 판매인 및 법인보험대리점 공식 정보 조회(이클린보험서비스).",
  pathname: "/support/agent/",
});

export default function SupportAgentPage() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-8">
      {/* 상단 제목 (첨부파일 6 반영) */}
      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-slate-900">보험판매인 조회</h2>
        <p className="text-sm text-slate-600">
          금융소비자보호법 제16조2에 따른 방문·전화권유 판매인의 정보를 조회할 수 있는 서비스입니다.
        </p>
      </div>

      {/* 안내 박스 */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2 pb-6 border-b border-dashed border-slate-300">
          <p className="text-base sm:text-lg font-bold text-slate-900">
            방문판매인 등의 이름과 고유번호(직원의 경우 소속부서) 입력 시 방문판매인 등의 정보를 확인할 수 있습니다.
          </p>
          <p className="text-xs sm:text-sm text-slate-500">
            고유번호(또는 소속부서)를 모를 경우 해당 방문판매인 등에게 문의하시거나 고객센터({SITE_INFO.phone})에서 확인할 수 있습니다.
          </p>
        </div>

        {/* 모집종사자 정보조회 (이클린보험서비스) */}
        <div className="space-y-3">
          <h3 className="text-lg font-extrabold text-slate-900">모집종사자 정보조회</h3>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 border border-sky-200 flex items-center justify-center shrink-0">
                <span className="text-3xl font-black text-sky-600">e</span>
              </div>
              <div className="space-y-1">
                <div className="text-base font-extrabold text-slate-900">이클린보험서비스</div>
                <p className="text-xs sm:text-sm text-slate-600">
                  보험소비자가 보험설계사의 정보 및 법인보험대리점 공식정보 직접조회
                </p>
              </div>
            </div>

            <a
              href={SITE_INFO.eCleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#001C54] hover:bg-[#00388C] text-white text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              바로가기
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* 당사 법인보험대리점 등록 정보 */}
      <div className="rounded-2xl bg-blue-50/60 border border-blue-200 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[#1D63ED] shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold text-[#0F294A]">법인보험대리점 공식 등록정보</div>
            <p className="text-xs text-slate-700 mt-1">
              상호명: {SITE_INFO.fullName}
              <br />
              대리점등록번호: <strong>{SITE_INFO.agencyNumber}</strong>
              <br />
              사업자등록번호: {SITE_INFO.businessNumber}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold text-[#0F294A]">금융감독원 허가업체 안내</div>
            <p className="text-xs text-slate-700 mt-1">
              {SITE_INFO.legalNotice}
              <br />
              <span className="inline-flex items-center gap-1 mt-1 font-bold text-[#1D63ED]">
                <Phone className="w-3.5 h-3.5" /> 고객센터 문의: {SITE_INFO.phone}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

