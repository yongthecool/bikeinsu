import type { Metadata } from "next";
import Link from "next/link";
import { buildCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
};
import {
  CREDIT_CARD_BENEFITS,
  PARTNER_INSURERS,
  SITE_INFO,
  withBasePath,
} from "@/lib/constants";
import { getStaticPosts, getStaticQuotes } from "@/lib/gas-client";
import HomeInteractiveSection from "@/components/HomeInteractiveSection";
import HomeBoardSection from "@/components/HomeBoardSection";
import PenaltyCalculator from "@/components/PenaltyCalculator";
import {
  CreditCard,
  FileText,
  UserCheck,
  Car,
} from "lucide-react";
import KakaoTalkIcon from "@/components/KakaoTalkIcon";

export default function HomePage() {
  const initialQuotes = getStaticQuotes();
  const notices = getStaticPosts("NOTICE").slice(0, 5);
  const qnas = getStaticPosts("QNA").slice(0, 5);
  const infos = getStaticPosts("INFO").slice(0, 5);

  const now = new Date();
  const todayLabel = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}`;

  return (
    <div className="space-y-12 pb-8">
      {/* 1~3. 히어로 + 빠르고 간편한 비교견적 + 실시간 견적신청 현황 */}
      <HomeInteractiveSection initialQuotes={initialQuotes} todayLabel={todayLabel} />

      {/* 8. 제휴보험사 (현대 DB KB 삼성 메리츠 공식 CI 로고) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-extrabold text-[#001C54]">
              주요 제휴보험사 5개사 실시간 비교
            </h2>
            <span className="text-xs font-medium text-slate-500">
              현대해상 · DB손해보험 · KB손해보험 · 삼성화재 · 메리츠화재 공식 비교견적
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {PARTNER_INSURERS.map((insurer) => (
              <Link
                key={insurer.name}
                href="/quote/bike"
                className="rounded-xl bg-white border border-slate-200 hover:border-[#00388C] px-4 py-5 flex flex-col items-center justify-center text-center transition-all hover:shadow-sm"
              >
                <div className="h-14 w-full flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath(insurer.logo)}
                    alt={insurer.name}
                    className="max-h-13 max-w-[130px] object-contain"
                  />
                </div>
                <span className="sr-only">{insurer.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 게시판 일부 보이기: 공지사항 / 질문과답변 / 오토바이보험정보 (실시간 삭제·신규글 반영) */}
      <HomeBoardSection
        initialNotices={notices}
        initialQnas={qnas}
        initialInfos={infos}
      />

      {/* 5. 미가입과태료계산기 & 6. 신용카드 무이자 안내 & 7. 카톡상담 바로가기 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <PenaltyCalculator showTable={false} />
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-[#001C54] px-5 py-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-5 h-5 text-slate-200" />
                  <div>
                    <h3 className="font-extrabold text-base">신용카드 무이자 안내</h3>
                    <p className="text-xs text-slate-300">
                      최저보험료와 함께 무이자 할부 혜택을 확인하세요.
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2">
                  {CREDIT_CARD_BENEFITS.map((item) => (
                    <div
                      key={item.card}
                      className="rounded-lg border border-slate-200/80 bg-[#F8FAFC] px-3 py-2.5"
                    >
                      <div className="text-xs font-extrabold text-[#001C54]">{item.card}</div>
                      <div className="text-xs font-bold text-[#00388C] mt-0.5">{item.months}</div>
                      <div className="text-[11px] text-slate-500">{item.note}</div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-3">
                  ※ 보험사 및 카드사 정책에 따라 무이자 개월 수는 변동될 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 바로가기 4종 1줄 정렬 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <Link
            href="/plate-confirm"
            className="rounded-xl bg-white border border-slate-200 p-5 hover:border-[#00388C] hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <FileText className="w-5 h-5 text-[#00388C] mb-3" />
            <div>
              <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                번호확정요청
              </div>
              <div className="text-xs text-slate-500 mt-0.5">차대번호 가입 후 번호판 등록</div>
            </div>
          </Link>

          <Link
            href="/quote/car"
            className="rounded-xl bg-white border border-slate-200 p-5 hover:border-[#00388C] hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <Car className="w-5 h-5 text-[#00388C] mb-3" />
            <div>
              <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                자동차보험 비교견적
              </div>
              <div className="text-xs text-slate-500 mt-0.5">9개 보험사 최저가 비교</div>
            </div>
          </Link>

          <Link
            href="/support/agent"
            className="rounded-xl bg-white border border-slate-200 p-5 hover:border-[#00388C] hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <UserCheck className="w-5 h-5 text-[#00388C] mb-3" />
            <div>
              <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                보험판매인조회
              </div>
              <div className="text-xs text-slate-500 mt-0.5">이클린보험서비스 공식 조회</div>
            </div>
          </Link>

          <a
            href={SITE_INFO.kakaoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#001C54] hover:bg-[#00388C] text-white p-5 transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <KakaoTalkIcon className="w-8 h-8" showBadge />
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FEE500] text-[#191919]">
                바로가기 &gt;
              </span>
            </div>
            <div>
              <div className="font-extrabold text-sm text-white">1:1 카카오톡 상담</div>
              <div className="text-xs text-slate-300 mt-0.5">전문 상담사가 빠르게 안내</div>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
