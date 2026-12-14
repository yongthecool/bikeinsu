"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import BikeQuoteForm, { PublicQuoteItem } from "@/components/BikeQuoteForm";
import { SITE_INFO } from "@/lib/constants";
import { fetchPublicQuotes } from "@/lib/gas-client";
import {
  Phone,
  Printer,
  Mail,
  ClipboardCheck,
  BadgePercent,
  ShieldCheck,
  FileCheck2,
  ArrowRight,
  Clock,
} from "lucide-react";
import KakaoTalkIcon from "@/components/KakaoTalkIcon";

interface HomeInteractiveSectionProps {
  initialQuotes: PublicQuoteItem[];
  todayLabel: string;
}

export default function HomeInteractiveSection({
  initialQuotes,
  todayLabel,
}: HomeInteractiveSectionProps) {
  const [quotes, setQuotes] = useState<PublicQuoteItem[]>(initialQuotes);
  const [newestId, setNewestId] = useState<number | null>(null);
  const [liveTodayLabel, setLiveTodayLabel] = useState(todayLabel);

  useEffect(() => {
    const now = new Date();
    setLiveTodayLabel(
      `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}`
    );
    fetchPublicQuotes().then((live) => {
      if (live.length > 0) setQuotes(live);
    });
  }, []);

  const handleNewQuote = (created: PublicQuoteItem) => {
    setQuotes((prev) => [created, ...prev].slice(0, 10));
    setNewestId(created.id);
  };

  return (
    <>
      {/* 히어로 + 빠르고 간편한 비교견적 (SGI Deep Blue -> SGI Blue 금융권 톤) */}
      <section className="relative bg-gradient-to-br from-[#001C54] via-[#00286E] to-[#00388C] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 20%, #3B82F6 0%, transparent 45%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 좌측: 오토바이보험비교견적서비스 안내 */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-slate-100">
                <ShieldCheck className="w-4 h-4 text-[#EB3300]" />
                금융감독원 허가 보험대리점 (등록번호 {SITE_INFO.agencyNumber})
              </div>

              <div>
                <p className="text-slate-300 font-semibold text-sm sm:text-base mb-1.5 tracking-wide">
                  오토바이보험비교견적서비스
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-tight tracking-tight text-white">
                  5대 보험사 한눈에 비교,
                  <br />
                  신뢰할 수 있는 오토바이보험
                </h1>
                <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
                  가정용·출퇴근용부터 배달·유상운송용까지 현대·DB·KB·삼성·메리츠
                  주요 손해보험사 보험료를 투명하고 신속하게 비교해 드립니다.
                </p>
              </div>

              {/* 대표 전화번호 박스 */}
              <div className="rounded-xl bg-white/8 backdrop-blur border border-white/15 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-300 font-semibold">실시간 비교견적 상담전화</div>
                    <a
                      href={`tel:${SITE_INFO.phone}`}
                      className="text-3xl sm:text-4xl font-black text-white tracking-tight hover:text-slate-200 transition-colors flex items-center gap-2 mt-0.5"
                    >
                      <Phone className="w-6 h-6 text-[#EB3300]" />
                      {SITE_INFO.phone}
                    </a>
                  </div>
                  <a
                    href={SITE_INFO.kakaoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-[#001C54] font-extrabold text-sm shadow-sm transition-colors"
                  >
                    <KakaoTalkIcon className="w-7 h-7" showBadge />
                    <span>1:1 카톡상담</span>
                  </a>
                </div>
                <div className="pt-3 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-medium text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Printer className="w-4 h-4 text-slate-300" />
                    FAX 접수 : {SITE_INFO.fax}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-slate-300" />
                    E-mail 접수 : {SITE_INFO.email}
                  </span>
                </div>
              </div>

              {/* 보험가입 절차 4단계 */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[
                  { icon: ClipboardCheck, step: "01", title: "비교견적신청" },
                  { icon: BadgePercent, step: "02", title: "최저보험료안내" },
                  { icon: ShieldCheck, step: "03", title: "보험가입" },
                  { icon: FileCheck2, step: "04", title: "증권출력" },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl bg-white/6 border border-white/12 px-2 py-3 text-center"
                  >
                    <item.icon className="w-6 h-6 text-slate-200 mx-auto mb-1.5" />
                    <div className="text-xs text-slate-300 font-bold">STEP {item.step}</div>
                    <div className="text-sm font-bold text-white mt-0.5 leading-tight tracking-tight">
                      {item.title}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 우측: 빠르고 간편한 비교견적 폼 카드 */}
            <div className="lg:col-span-7">
              <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                <div className="bg-[#001C54] px-6 py-4 text-white flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#EB3300]">
                  <div>
                    <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                      빠르고 간편한 비교견적
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                      비교견적 요청해 주시면, 빠르게 안내해 드립니다.
                    </p>
                  </div>
                  <Link
                    href="/quote/bike"
                    className="text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1"
                  >
                    상세견적 <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="p-5 sm:p-6">
                  <BikeQuoteForm
                    compact
                    buttonLabel="비교견적 신청하기"
                    onSuccess={handleNewQuote}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 실시간 견적신청 현황 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-5 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#EB3300]" />
              <h2 className="text-lg font-extrabold text-[#001C54]">
                실시간 오토바이보험 비교견적 신청 현황
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Clock className="w-3.5 h-3.5 text-[#00388C]" />
              오토바이보험넷 {liveTodayLabel} 현재기준
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {quotes.slice(0, 6).map((q) => (
              <Link
                key={q.id}
                href="/quote/bike"
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] hover:border-[#00388C] hover:bg-[#F0F4FA] transition-colors ${
                  newestId === q.id ? "animate-new-quote border-[#00388C]" : ""
                }`}
              >
                <div className="text-sm font-medium text-slate-700 truncate">
                  <span className="text-[#001C54] font-extrabold mr-1.5">{q.maskedName}</span>
                  <span>
                    {q.birthYear} {q.ageLimit} {q.displacementShort}{" "}
                    {q.usageType === "가정용" ? "책임보험" : q.usageType}
                  </span>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-md text-xs font-bold ${
                    q.status === "상담완료" || q.status === "가입완료"
                      ? "bg-[#001C54] text-white"
                      : q.status === "상담중"
                        ? "bg-[#E6EEFB] text-[#00388C]"
                        : "bg-[#FFF1ED] text-[#EB3300] border border-[#EB3300]/20"
                  }`}
                >
                  {q.status}
                </span>
              </Link>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3 text-right">
            ※ 상단 비교견적 신청 시 실시간으로 성** 상담신청 내역이 업데이트됩니다.
          </p>
        </div>
      </section>
    </>
  );
}
