import type { Metadata } from "next";
import BikeQuoteForm from "@/components/BikeQuoteForm";
import { PARTNER_INSURERS, SITE_INFO } from "@/lib/constants";
import { ShieldCheck, CheckCircle2, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "오토바이보험 비교견적신청",
  description:
    "실시간으로 오토바이보험 5개 제휴 보험사(현대, DB, KB, 삼성, 메리츠) 보험료를 비교해보고 저렴하게 가입하세요. 대표번호 1599-0524",
};

const SAMPLE_COMPARISON = [
  { company: "A사", basic1000: "최저가 기준", diff1000: "← 최저가", diffInfinite: "← 최저가", highlight: true },
  { company: "B사", basic1000: "+19,137원", diff1000: "+19,137원", diffInfinite: "+15,364원", highlight: false },
  { company: "C사", basic1000: "+63,274원", diff1000: "+63,274원", diffInfinite: "+67,356원", highlight: false },
  { company: "D사", basic1000: "+90,978원", diff1000: "+90,978원", diffInfinite: "+112,738원", highlight: false },
  { company: "E사", basic1000: "+120,997원", diff1000: "+120,997원", diffInfinite: "+122,491원", highlight: false },
];

export default function BikeQuotePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* 페이지 헤더 */}
      <div className="bg-gradient-to-r from-[#0F294A] to-[#1D4E89] rounded-2xl p-6 sm:p-8 text-white shadow-md">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-2">
          <ShieldCheck className="w-4 h-4" />
          실시간 오토바이보험 비교견적
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
          실시간으로 오토바이보험 비교해 보고{" "}
          <span className="text-amber-400">저렴하게 가입하세요.</span>
        </h1>
        <p className="text-sm text-sky-100 mt-2">
          동일한 조건이라도 보험사별로 최대 12만원 이상 보험료 차이가 발생합니다. 현대·DB·KB·삼성·메리츠 5대 보험사를 한 번에 비교해 드립니다.
        </p>

        {/* 제휴사 배지 */}
        <div className="flex flex-wrap gap-2 mt-4">
          {PARTNER_INSURERS.map((ins) => (
            <span
              key={ins.name}
              className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-white"
            >
              {ins.name}
            </span>
          ))}
        </div>
      </div>

      {/* 보험사별 비교 예시 표 (첨부파일 2 반영) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0F294A]">
            보험사별 오토바이보험료 비교 예시 (책임보험 / 종합보험)
          </h2>
          <span className="text-xs text-slate-500">
            ※ 가입 조건·연령·경력에 따라 실제 산출 보험료는 달라질 수 있습니다.
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-center border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold">
                <th className="py-3 px-4 border-b border-r border-slate-200">보험사</th>
                <th className="py-3 px-4 border-b border-r border-slate-200">
                  기본 (책임보험 + 대물1천/2천)
                </th>
                <th className="py-3 px-4 border-b border-slate-200">
                  대인무한 + 자손 (종합담보)
                </th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_COMPARISON.map((row) => (
                <tr
                  key={row.company}
                  className={row.highlight ? "bg-blue-50/80 font-extrabold text-[#1D63ED]" : "hover:bg-slate-50"}
                >
                  <td className="py-2.5 px-4 border-b border-r border-slate-200 font-bold">
                    {row.company}
                  </td>
                  <td className="py-2.5 px-4 border-b border-r border-slate-200">
                    {row.highlight ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1D63ED] text-white text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 최저가 비교기준
                      </span>
                    ) : (
                      <span className="text-slate-600">{row.diff1000}</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-200">
                    {row.highlight ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 최저가 비교기준
                      </span>
                    ) : (
                      <span className="text-slate-600">{row.diffInfinite}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 비교견적 신청 양식 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="border-b border-slate-100 pb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F294A]">실시간 비교견적 &amp; 상담 신청</h2>
            <p className="text-sm text-slate-500 mt-1">
              아래 양식에 정보를 기입하여 상담신청해 주시면 실시간 비교견적을 확인하실 수 있습니다.
            </p>
          </div>
          <a
            href={`tel:${SITE_INFO.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-extrabold text-[#0F294A]"
          >
            <Phone className="w-4 h-4 text-[#1D63ED]" />
            전화상담 {SITE_INFO.phone}
          </a>
        </div>

        <BikeQuoteForm showMemo buttonLabel="실시간견적 & 상담요청" />
      </div>
    </div>
  );
}

