"use client";

import { useState } from "react";
import { BikeRateResult, CoverageTable } from "@/lib/rates";
import { SITE_INFO } from "@/lib/constants";
import BrandLogo from "@/components/BrandLogo";
import KakaoTalkIcon from "@/components/KakaoTalkIcon";
import { X, Phone, ArrowLeft, ShieldPlus } from "lucide-react";

interface QuoteResultModalProps {
  result: BikeRateResult;
  customerName: string;
  onClose: () => void;
}

function PriceTableCard({
  table,
  accent = "basic",
}: {
  table: CoverageTable;
  accent?: "basic" | "infinite" | "jaso";
}) {
  const headerClass =
    accent === "jaso"
      ? "bg-[#FEF3C7] text-[#001C54] border-b border-amber-200"
      : accent === "infinite"
        ? "bg-[#E6EEFB] text-[#001C54] border-b border-[#00388C]/20"
        : "bg-slate-100 text-[#001C54] border-b border-slate-200";

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
      <div className={`px-3 py-2 text-center font-extrabold text-sm ${headerClass}`}>
        {table.title}
      </div>
      <table className="w-full text-xs sm:text-sm text-center border-collapse">
        <thead>
          <tr className="bg-[#F8FAFC] text-[#00388C] text-xs font-bold border-b border-slate-200">
            <th className="py-2 px-2 w-16 border-r border-slate-100">보험사</th>
            <th className="py-2 px-2 border-r border-slate-100">보험가격</th>
            <th className="py-2 px-2">최저가비교</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.rows.map((row, idx) => (
            <tr
              key={row.label}
              className={idx === 0 ? "bg-[#F0F4FA]/70 font-extrabold" : "hover:bg-slate-50"}
            >
              <td className="py-2 px-2 border-r border-slate-100 font-bold text-[#001C54]">
                {row.label}
              </td>
              <td className="py-2 px-2 border-r border-slate-100 font-bold text-slate-900">
                {row.price.toLocaleString()} 원
              </td>
              <td className="py-2 px-2">
                {idx === 0 ? (
                  <span className="text-[#EB3300] font-extrabold">&lt;--- 최저가</span>
                ) : (
                  <span className="text-slate-500 font-medium">
                    +{row.diff.toLocaleString()} 원
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function QuoteResultModal({
  result,
  customerName,
  onClose,
}: QuoteResultModalProps) {
  const [showJaso, setShowJaso] = useState(false);

  const now = new Date();
  const baseDateLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ~ 1년`;
  const rightTables = showJaso ? result.jasoTables : result.infiniteTables;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* 상단 헤더 */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <BrandLogo variant="light" size="sm" />
            <div className="text-xs sm:text-sm font-bold text-[#001C54] leading-snug">
              당사 견적 데이터의 부정사용을 막기 위해 보험회사명을{" "}
              <span className="text-[#00388C] font-extrabold">A B C D</span>로 표기 하였습니다.
              <br className="hidden sm:inline" /> 상담 시 알려드리겠습니다.{" "}
              <a
                href={`tel:${SITE_INFO.phone}`}
                className="text-[#EB3300] font-extrabold ml-1 hover:underline"
              >
                TEL : {SITE_INFO.phone}
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            aria-label="결과창 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 조건 요약 & 자손포함/돌아가기 전환 바 */}
        <div className="bg-[#F5F7FA] border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs text-slate-500 font-semibold">
              {customerName ? `${customerName}님 조회 조건: ` : "조회 조건: "}
              <span className="text-[#001C54] font-bold">{result.matchedCondition}</span>
            </div>
            {showJaso ? (
              <div className="text-xs sm:text-sm font-bold text-[#00388C]">
                기준일 : {baseDateLabel}
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-slate-700 font-medium">
                최근 2년간{" "}
                <strong className="text-[#EB3300]">법규위반이 없다면</strong> 보험료는{" "}
                <strong className="text-[#001C54]">추가로 할인</strong>됩니다.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowJaso((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold text-sm shadow-xs transition-colors cursor-pointer ${
              showJaso
                ? "bg-[#001C54] hover:bg-[#00388C] text-white"
                : "bg-[#00388C] hover:bg-[#001C54] text-white"
            }`}
          >
            {showJaso ? (
              <>
                <ArrowLeft className="w-4 h-4" />
                돌아가기 (대인무한 견적)
              </>
            ) : (
              <>
                <ShieldPlus className="w-4 h-4" />
                자손포함견적보기
              </>
            )}
          </button>
        </div>

        {/* 좌우 8개 비교견적 표 */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* 좌측 4표: 책임보험 + 대물 */}
          <div className="space-y-4">
            {result.basicTables.map((t) => (
              <PriceTableCard key={t.title} table={t} accent="basic" />
            ))}
          </div>

          {/* 우측 4표: 대인무한추가 또는 대인무한+자손추가 */}
          <div className="space-y-4">
            {rightTables.map((t) => (
              <PriceTableCard
                key={t.title}
                table={t}
                accent={showJaso ? "jaso" : "infinite"}
              />
            ))}
          </div>
        </div>

        {/* 하단 상담 안내 바 */}
        <div className="bg-[#001C54] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-200">
            상담신청이 정상 접수되었습니다. 최저가 보험사명 확인 및 가입 문의는 전화 또는 카톡으로 바로 안내해 드립니다.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`tel:${SITE_INFO.phone}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold"
            >
              <Phone className="w-4 h-4 text-[#EB3300]" />
              {SITE_INFO.phone}
            </a>
            <a
              href={SITE_INFO.kakaoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-[#001C54] text-xs sm:text-sm font-extrabold"
            >
              <KakaoTalkIcon className="w-5 h-5" />
              1:1 카톡상담
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

