import type { Metadata } from "next";
import BikeQuoteForm from "@/components/BikeQuoteForm";
import { PARTNER_INSURERS, SITE_INFO, withBasePath } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { ShieldCheck, CheckCircle2, Phone } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "오토바이보험 비교견적신청",
  description:
    "실시간으로 오토바이보험 5개 제휴 보험사(현대, DB, KB, 삼성, 메리츠) 보험료를 비교해보고 저렴하게 가입하세요. 대표번호 1599-0524",
  pathname: "/quote/bike/",
});

const SAMPLE_COMPARISON = [
  { company: "A사", diff1000: "← 최저가", diffInfinite: "← 최저가", highlight: true },
  { company: "B사", diff1000: "+19,137원", diffInfinite: "+15,364원", highlight: false },
  { company: "C사", diff1000: "+63,274원", diffInfinite: "+67,356원", highlight: false },
  { company: "D사", diff1000: "+90,978원", diffInfinite: "+112,738원", highlight: false },
  { company: "E사", diff1000: "+120,997원", diffInfinite: "+122,491원", highlight: false },
];

export default function BikeQuotePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* 페이지 헤더 */}
      <div className="bg-gradient-to-r from-[#001C54] to-[#00388C] rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 mb-2">
          <ShieldCheck className="w-4 h-4 text-[#EB3300]" />
          오토바이보험 비교견적서비스
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
          오토바이보험 비교견적해 보고 합리적으로 가입하세요.
        </h1>
        <p className="text-sm text-slate-300 mt-2">
          동일한 조건이라도 보험사별로 최대 12만원 이상 보험료 차이가 발생합니다. 현대·DB·KB·삼성·메리츠 5대 손해보험사를 한 번에 비교해 드립니다.
        </p>

        {/* 제휴사 공식 CI 바 */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 mt-5">
          {PARTNER_INSURERS.map((ins) => (
            <div
              key={ins.name}
              className="rounded-lg bg-white px-3 py-2 flex items-center justify-center h-11"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBasePath(ins.logo)}
                alt={ins.name}
                className="max-h-8 max-w-[90px] object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 보험사별 비교 예시 표 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#001C54]">
            보험사별 오토바이보험료 비교 예시 (책임보험 / 종합보험)
          </h2>
          <span className="text-xs text-slate-500">
            ※ 가입 조건·연령·경력에 따라 실제 산출 보험료는 달라질 수 있습니다.
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-center border-collapse">
            <thead>
              <tr className="bg-[#F0F4FA] text-[#001C54] font-bold">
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
                  className={row.highlight ? "bg-[#F8FAFC] font-extrabold text-[#001C54]" : "hover:bg-slate-50"}
                >
                  <td className="py-2.5 px-4 border-b border-r border-slate-200 font-bold">
                    {row.company}
                  </td>
                  <td className="py-2.5 px-4 border-b border-r border-slate-200">
                    {row.highlight ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#00388C] text-white text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 최저가 비교기준
                      </span>
                    ) : (
                      <span className="text-slate-600">{row.diff1000}</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 border-b border-slate-200">
                    {row.highlight ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#001C54] text-white text-xs font-bold">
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-5">
        <div className="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#001C54]">오토바이보험 비교견적 &amp; 상담 신청</h2>
            <p className="text-sm text-slate-500 mt-1">
              아래 양식에 정보를 기입하여 상담신청해 주시면 비교견적하여 빠르게 안내드리겠습니다.
            </p>
          </div>
          <a
            href={`tel:${SITE_INFO.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F0F4FA] hover:bg-slate-200 text-sm font-extrabold text-[#001C54]"
          >
            <Phone className="w-4 h-4 text-[#EB3300]" />
            전화상담 {SITE_INFO.phone}
          </a>
        </div>

        <BikeQuoteForm showMemo buttonLabel="오토바이보험 비교견적 & 상담요청" />
      </div>
    </div>
  );
}
