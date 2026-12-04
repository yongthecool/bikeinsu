import type { Metadata } from "next";
import { INSURER_CALL_CENTERS, SITE_INFO } from "@/lib/constants";
import PenaltyCalculator from "@/components/PenaltyCalculator";
import { FileCheck2, Printer, Mail, Phone, MessageCircle, Info } from "lucide-react";

export const metadata: Metadata = {
  title: "번호확정요청",
  description:
    "오토바이보험 신규 등록 시 차대번호로 가입하신 경우 번호판 발급 후 번호확정 요청 안내. 팩스 0505-990-8800 및 주요 보험사 콜센터 번호 안내.",
};

export default function PlateConfirmPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* 상단 번호확정요청 안내 카드 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-[#001C54] to-[#00388C] p-6 sm:p-8 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-slate-200 mb-3">
            BIKEINSU · {SITE_INFO.phone}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">오토바이보험 번호확정요청</h1>
          <p className="text-slate-200 text-sm sm:text-base mt-2">
            신규 등록 시 <strong>차대번호</strong>로 가입하셨다면, 번호판 발급 후 반드시{" "}
            <strong>번호확정</strong>을 진행해 주세요.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* 필요서류 및 접수처 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#00388C] font-extrabold text-sm">
                <FileCheck2 className="w-5 h-5" />
                필요서류
              </div>
              <div className="text-base font-bold text-[#001C54]">
                자동차등록증 (이륜자동차 사용신고필증)
              </div>
              <p className="text-xs text-slate-600">
                번호판 번호와 차대번호가 잘 보이도록 촬영 또는 사본 준비
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#00388C] font-extrabold text-sm">
                <Printer className="w-5 h-5" />
                팩스 / 이메일 접수
              </div>
              <div className="text-base font-extrabold text-[#001C54]">
                FAX : {SITE_INFO.fax}
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {SITE_INFO.email}
              </div>
            </div>

            <div className="rounded-xl bg-[#F0F4FA] border border-[#00388C]/20 p-4 space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#001C54] font-extrabold text-sm">
                  <MessageCircle className="w-5 h-5 text-[#00388C]" />
                  카카오톡 사진 전송
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  사용신고필증 사진을 카톡으로 보내주시면 빠르게 번호확정을 도와드립니다.
                </p>
              </div>
              <a
                href={SITE_INFO.kakaoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#001C54] hover:bg-[#00388C] text-white text-xs font-extrabold transition-colors"
              >
                카톡으로 서류 보내기
              </a>
            </div>
          </div>

          {/* 보험사 콜센터 안내 */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-start gap-2 rounded-xl bg-[#001C54] text-white px-4 py-3 text-sm font-bold">
              <Info className="w-5 h-5 text-[#EB3300] shrink-0 mt-0.5" />
              <span>※ 가입하신 보험사 콜센터를 통하시면, 팩스 전송 없이 전화로 바로 번호확정 등록이 가능합니다.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {INSURER_CALL_CENTERS.map((item) => (
                <a
                  key={item.name}
                  href={`tel:${item.tel}`}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all hover:shadow-xs ${
                    item.partner
                      ? "bg-[#F8FAFC] border-[#00388C]/30 hover:border-[#00388C]"
                      : "bg-white border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div>
                    <div className="font-bold text-[#001C54] text-sm">{item.name}</div>
                    {item.partner && (
                      <span className="text-[10px] font-bold text-[#00388C]">주요 제휴사</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 font-extrabold text-[#001C54] text-base">
                    <Phone className="w-4 h-4 text-[#00388C]" />
                    {item.tel}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 하단 미가입과태료계산기 */}
      <PenaltyCalculator showTable={false} />
    </div>
  );
}
