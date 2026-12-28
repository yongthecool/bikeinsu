import type { Metadata } from "next";
import CarQuoteForm from "@/components/CarQuoteForm";
import { SITE_INFO } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";
import { Car, Phone, TrendingDown } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "자동차보험 비교견적신청",
  description:
    "9개 보험사 자동차보험 비교견적신청. 오프라인·다이렉트 보험료를 한눈에 비교하여 최적의 자동차보험사로 안내해 드립니다. 1599-0524",
  pathname: "/quote/car/",
});

const OFFLINE_DATA = [
  { name: "A화재", price: 396260 },
  { name: "B화재", price: 391670 },
  { name: "C화재", price: 397090 },
  { name: "D화재", price: 372610 },
  { name: "E화재", price: 385800 },
  { name: "F화재", price: 437410 },
  { name: "G화재", price: 389250 },
  { name: "H화재", price: 415970 },
  { name: "I화재", price: 401200 },
];

const DIRECT_DATA = [
  { name: "A화재", price: 299720 },
  { name: "B화재", price: 344890 },
  { name: "C화재", price: 291780 },
  { name: "D화재", price: 344320 },
  { name: "E화재", price: 336230 },
  { name: "F화재", price: 330790 },
  { name: "G화재", price: 325900 },
  { name: "H화재", price: 378360 },
  { name: "I화재", price: 299480 },
];

export default function CarQuotePage() {
  const maxPrice = 450000;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* 히어로 배너 (금융권 SGI Deep Blue -> Blue) */}
      <div className="bg-gradient-to-r from-[#001C54] to-[#00388C] rounded-2xl p-6 sm:p-8 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-slate-200 mb-3">
          <TrendingDown className="w-4 h-4 text-[#EB3300]" />
          비교할수록 합리적인 보험료
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
          9개 보험사 자동차보험 비교견적신청
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2">
          9개사 보험료를 비교하여 가장 적합한 보험사를 선택하시면 더욱 합리적으로 이용하실 수 있습니다.
        </p>
      </div>

      {/* 오프라인 vs 직판 상품 비교 차트 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-5">
        <div>
          <h2 className="text-lg font-extrabold text-[#001C54] flex items-center gap-2">
            <Car className="w-5 h-5 text-[#00388C]" />
            보험사별 자동차보험료 비교 예시 (2000cc 초과 대형차 기준)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            31세/남자/가입경력 3년 이상, 출퇴근 및 가정용, 대인배상2 무한, 대물배상 3,000만원 기준 공시자료 인용 (단위: 원)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 오프라인 상품 */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2.5">
            <div className="text-sm font-extrabold text-slate-700 pb-2 border-b border-slate-200">
              오프라인 상품 비교
            </div>
            {OFFLINE_DATA.map((item) => (
              <div key={item.name} className="flex items-center gap-2.5 text-xs">
                <span className="w-12 font-bold text-slate-600 shrink-0">{item.name}</span>
                <div className="flex-1 bg-slate-200 rounded-full h-3.5 overflow-hidden">
                  <div
                    className="h-full bg-slate-500 rounded-full"
                    style={{ width: `${Math.round((item.price / maxPrice) * 100)}%` }}
                  />
                </div>
                <span className="w-20 text-right font-bold text-slate-700 shrink-0">
                  {item.price.toLocaleString()}원
                </span>
              </div>
            ))}
          </div>

          {/* 직판(다이렉트) 상품 */}
          <div className="rounded-xl bg-[#F0F4FA] border border-[#00388C]/20 p-4 space-y-2.5">
            <div className="text-sm font-extrabold text-[#001C54] pb-2 border-b border-[#00388C]/15">
              직판(다이렉트) 상품 비교
            </div>
            {DIRECT_DATA.map((item) => (
              <div key={item.name} className="flex items-center gap-2.5 text-xs">
                <span className="w-12 font-bold text-[#001C54] shrink-0">{item.name}</span>
                <div className="flex-1 bg-white rounded-full h-3.5 overflow-hidden border border-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      item.price <= 300000 ? "bg-[#EB3300]" : "bg-[#00388C]"
                    }`}
                    style={{ width: `${Math.round((item.price / maxPrice) * 100)}%` }}
                  />
                </div>
                <span
                  className={`w-20 text-right font-extrabold shrink-0 ${
                    item.price <= 300000 ? "text-[#EB3300]" : "text-[#001C54]"
                  }`}
                >
                  {item.price.toLocaleString()}원
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center pt-2 text-base sm:text-lg font-extrabold text-[#001C54]">
          문의 주시면, 최적의 자동차보험사로 안내드리겠습니다.
        </div>
      </div>

      {/* 자동차보험 비교견적 신청 폼 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-extrabold text-[#001C54]">자동차보험 비교견적 예약 신청</h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              만기 30일 전부터 무료 비교견적 산출이 가능합니다.
            </p>
          </div>
          <a
            href={`tel:${SITE_INFO.phone}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F0F4FA] hover:bg-slate-200 text-sm font-extrabold text-[#001C54]"
          >
            <Phone className="w-4 h-4 text-[#EB3300]" />
            {SITE_INFO.phone}
          </a>
        </div>

        <CarQuoteForm />
      </div>
    </div>
  );
}
