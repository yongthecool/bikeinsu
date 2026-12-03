import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  CREDIT_CARD_BENEFITS,
  PARTNER_INSURERS,
  SITE_INFO,
  extractBirthYearLabel,
  extractCcShortLabel,
  maskCustomerName,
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
  MessageCircle,
  UserCheck,
  Car,
} from "lucide-react";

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
    status: q.status,
    createdAt: q.createdAt.toISOString(),
  }));

  const now = new Date();
  const todayLabel = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}`;

  return (
    <div className="space-y-12 pb-8">
      {/* 1~3. 히어로 + 빠르고 간편한 비교견적 + 실시간 견적신청 현황 */}
      <HomeInteractiveSection initialQuotes={initialQuotes} todayLabel={todayLabel} />

      {/* 8. 제휴보험사 (현대 DB KB 삼성 메리츠) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F294A]">
              주요 제휴보험사 5개사 실시간 비교
            </h2>
            <span className="text-xs text-slate-500">
              현대 · DB · KB · 삼성 · 메리츠 공식 비교견적
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {PARTNER_INSURERS.map((insurer) => (
              <div
                key={insurer.name}
                style={{ backgroundColor: insurer.bg }}
                className="rounded-xl border border-slate-200/70 px-4 py-4 flex flex-col items-center justify-center text-center transition-transform hover:-translate-y-0.5"
              >
                <span
                  style={{
                    backgroundColor: insurer.color,
                    color: insurer.textColor || "#FFFFFF",
                  }}
                  className="px-3 py-1 rounded-full text-xs font-extrabold tracking-wide mb-2"
                >
                  {insurer.short}
                </span>
                <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {insurer.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 게시판 일부 보이기: 공지사항 / 질문과답변 / 오토바이보험정보 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 공지사항 */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#1D63ED]" />
                <h2 className="font-extrabold text-slate-900">공지사항</h2>
              </div>
              <Link
                href="/support/notice"
                className="text-xs font-bold text-slate-500 hover:text-[#1D63ED] inline-flex items-center gap-0.5"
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
                    <span className="text-sm text-slate-700 group-hover:text-[#1D63ED] truncate font-medium">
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
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-500" />
                <h2 className="font-extrabold text-slate-900">질문과답변 (Q&amp;A)</h2>
              </div>
              <Link
                href="/support/qna"
                className="text-xs font-bold text-slate-500 hover:text-[#1D63ED] inline-flex items-center gap-0.5"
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
                    <span className="text-sm text-slate-700 group-hover:text-[#1D63ED] truncate font-medium">
                      {post.title}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        post.answer
                          ? "bg-emerald-100 text-emerald-700"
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
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <h2 className="font-extrabold text-slate-900">오토바이보험정보</h2>
              </div>
              <Link
                href="/support/info"
                className="text-xs font-bold text-slate-500 hover:text-[#1D63ED] inline-flex items-center gap-0.5"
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
                    <span className="text-sm text-slate-700 group-hover:text-[#1D63ED] truncate font-medium">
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

      {/* 5. 미가입과태료계산기 & 6. 신용카드 무이자 안내 & 7. 카톡상담 배너 */}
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
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="font-extrabold text-base">신용카드 무이자 안내</h3>
                    <p className="text-xs text-slate-300">
                      최저보험료와 함께 무이자 할부 혜택도 누려보세요.
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2">
                  {CREDIT_CARD_BENEFITS.map((item) => (
                    <div
                      key={item.card}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                    >
                      <div className="text-xs font-extrabold text-slate-900">{item.card}</div>
                      <div className="text-xs font-bold text-[#1D63ED] mt-0.5">{item.months}</div>
                      <div className="text-[11px] text-slate-500">{item.note}</div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-3">
                  ※ 보험사 및 카드사 정책에 따라 무이자 개월 수는 변동될 수 있습니다.
                </p>
              </div>
            </div>

            {/* 주요 서비스 빠른 바로가기 */}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/plate-confirm"
                className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-[#1D63ED] hover:shadow-sm transition-all group"
              >
                <FileText className="w-6 h-6 text-[#1D63ED] mb-2" />
                <div className="font-extrabold text-sm text-slate-900 group-hover:text-[#1D63ED]">
                  번호확정요청
                </div>
                <div className="text-xs text-slate-500 mt-0.5">차대번호 가입 후 번호판 등록</div>
              </Link>

              <Link
                href="/quote/car"
                className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-[#1D63ED] hover:shadow-sm transition-all group"
              >
                <Car className="w-6 h-6 text-indigo-600 mb-2" />
                <div className="font-extrabold text-sm text-slate-900 group-hover:text-[#1D63ED]">
                  자동차보험 비교견적
                </div>
                <div className="text-xs text-slate-500 mt-0.5">9개 보험사 최저가 비교</div>
              </Link>

              <Link
                href="/support/agent"
                className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-[#1D63ED] hover:shadow-sm transition-all group"
              >
                <UserCheck className="w-6 h-6 text-emerald-600 mb-2" />
                <div className="font-extrabold text-sm text-slate-900 group-hover:text-[#1D63ED]">
                  보험판매인조회
                </div>
                <div className="text-xs text-slate-500 mt-0.5">이클린보험서비스 공식 조회</div>
              </Link>

              <a
                href={SITE_INFO.kakaoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-[#FEE500] border border-yellow-300 p-4 hover:bg-[#F5DC00] transition-all"
              >
                <MessageCircle className="w-6 h-6 text-[#191919] fill-[#191919] mb-2" />
                <div className="font-extrabold text-sm text-[#191919]">카카오톡 실시간 상담</div>
                <div className="text-xs text-[#3A2E00] mt-0.5">클릭 시 오픈채팅 바로연결</div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
