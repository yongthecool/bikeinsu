import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  CREDIT_CARD_BENEFITS,
  PARTNER_INSURERS,
  SITE_INFO,
  extractBirthYearLabel,
  extractCcShortLabel,
  maskCustomerName,
  resolveQuoteStatus,
} from "@/lib/constants";
import HomeInteractiveSection from "@/components/HomeInteractiveSection";
import PenaltyCalculator from "@/components/PenaltyCalculator";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CreditCard,
  FileText,
  HelpCircle,
  UserCheck,
  Car,
} from "lucide-react";
import KakaoTalkIcon from "@/components/KakaoTalkIcon";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [recentQuotes, notices, qnas, infos] = await Promise.all([
    prisma.bikeQuote.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.post.findMany({
      where: { boardType: "NOTICE" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.post.findMany({
      where: { boardType: "QNA" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.post.findMany({
      where: { boardType: "INFO" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const initialQuotes = recentQuotes.map((q) => ({
    id: q.id,
    maskedName: maskCustomerName(q.customerName),
    birthYear: extractBirthYearLabel(q.birthDate),
    ageLimit: q.ageLimit,
    displacementShort: extractCcShortLabel(q.displacement),
    usageType: q.usageType,
    summary: `${maskCustomerName(q.customerName)} ${extractBirthYearLabel(q.birthDate)} ${q.ageLimit} ${extractCcShortLabel(q.displacement)} ${q.usageType === "가정용" ? "책임보험" : q.usageType}`,
    status: resolveQuoteStatus(q.status, q.createdAt),
    createdAt: q.createdAt.toISOString(),
  }));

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
                    src={insurer.logo}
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

      {/* 4. 게시판 일부 보이기: 공지사항 / 질문과답변 / 오토바이보험정보 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 공지사항 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Bell className="w-4.5 h-4.5 text-[#00388C]" />
                <h2 className="font-extrabold text-[#001C54]">공지사항</h2>
              </div>
              <Link
                href="/support/notice"
                className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
              >
                더보기 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-slate-100 mt-2 flex-1">
              {notices.map((post) => (
                <li key={post.id} className="py-2.5">
                  <Link
                    href={`/support/notice/${post.id}`}
                    className="flex items-center justify-between gap-2 group"
                  >
                    <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                      {post.title}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {post.createdAt.toISOString().slice(5, 10)}
                    </span>
                  </Link>
                </li>
              ))}
              {notices.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">등록된 공지사항이 없습니다.</li>
              )}
            </ul>
          </div>

          {/* 질문과답변 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4.5 h-4.5 text-[#00388C]" />
                <h2 className="font-extrabold text-[#001C54]">질문과답변 (Q&amp;A)</h2>
              </div>
              <Link
                href="/support/qna"
                className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
              >
                더보기 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-slate-100 mt-2 flex-1">
              {qnas.map((post) => (
                <li key={post.id} className="py-2.5">
                  <Link
                    href={`/support/qna/${post.id}`}
                    className="flex items-center justify-between gap-2 group"
                  >
                    <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                      {post.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        post.answer
                          ? "bg-[#E6EEFB] text-[#00388C]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {post.answer ? "답변완료" : "대기중"}
                    </span>
                  </Link>
                </li>
              ))}
              {qnas.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">등록된 질문이 없습니다.</li>
              )}
            </ul>
          </div>

          {/* 오토바이보험정보 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-[#00388C]" />
                <h2 className="font-extrabold text-[#001C54]">오토바이보험정보</h2>
              </div>
              <Link
                href="/support/info"
                className="text-xs font-bold text-slate-500 hover:text-[#00388C] inline-flex items-center gap-0.5"
              >
                더보기 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-slate-100 mt-2 flex-1">
              {infos.map((post) => (
                <li key={post.id} className="py-2.5">
                  <Link
                    href={`/support/info/${post.id}`}
                    className="flex items-center justify-between gap-2 group"
                  >
                    <span className="text-sm text-slate-700 group-hover:text-[#00388C] truncate font-medium">
                      {post.title}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {post.createdAt.toISOString().slice(5, 10)}
                    </span>
                  </Link>
                </li>
              ))}
              {infos.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">등록된 보험정보가 없습니다.</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. 미가입과태료계산기 & 6. 신용카드 무이자 안내 & 7. 카톡상담 바로가기 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 좌측: 미가입과태료계산기 */}
          <div className="lg:col-span-7">
            <PenaltyCalculator showTable={false} />
          </div>

          {/* 우측: 신용카드 무이자 안내 + 바로가기 카드 */}
          <div className="lg:col-span-5 space-y-5">
            {/* 신용카드 무이자 안내 */}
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

            {/* 주요 서비스 빠른 바로가기 (절제된 금융권 톤) */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/plate-confirm"
                className="rounded-xl bg-white border border-slate-200 p-4 hover:border-[#00388C] hover:shadow-xs transition-all group"
              >
                <FileText className="w-5 h-5 text-[#00388C] mb-2" />
                <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                  번호확정요청
                </div>
                <div className="text-xs text-slate-500 mt-0.5">차대번호 가입 후 번호판 등록</div>
              </Link>

              <Link
                href="/quote/car"
                className="rounded-xl bg-white border border-slate-200 p-4 hover:border-[#00388C] hover:shadow-xs transition-all group"
              >
                <Car className="w-5 h-5 text-[#00388C] mb-2" />
                <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                  자동차보험 비교견적
                </div>
                <div className="text-xs text-slate-500 mt-0.5">9개 보험사 최저가 비교</div>
              </Link>

              <Link
                href="/support/agent"
                className="rounded-xl bg-white border border-slate-200 p-4 hover:border-[#00388C] hover:shadow-xs transition-all group"
              >
                <UserCheck className="w-5 h-5 text-[#00388C] mb-2" />
                <div className="font-extrabold text-sm text-[#001C54] group-hover:text-[#00388C]">
                  보험판매인조회
                </div>
                <div className="text-xs text-slate-500 mt-0.5">이클린보험서비스 공식 조회</div>
              </Link>

              <a
                href={SITE_INFO.kakaoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#001C54] hover:bg-[#00388C] text-white p-4 transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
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
          </div>
        </div>
      </section>
    </div>
  );
}
