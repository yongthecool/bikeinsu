"use client";

import { useState } from "react";
import { Calculator, RotateCcw, AlertTriangle } from "lucide-react";

interface PenaltyCalculatorProps {
  showTable?: boolean;
}

export default function PenaltyCalculator({ showTable = true }: PenaltyCalculatorProps) {
  const [daysInput, setDaysInput] = useState("");
  const [personalFine, setPersonalFine] = useState<number | null>(null);
  const [propertyFine, setPropertyFine] = useState<number | null>(null);

  const calculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const days = Math.max(0, Math.floor(Number(daysInput) || 0));

    if (days <= 0) {
      setPersonalFine(0);
      setPropertyFine(0);
      return;
    }

    // 50cc 이상 이륜차 기준:
    // 대인배상 I: 10일 이내 6,000원 / 초과 1일당 1,200원 / 한도 200,000원
    // 대물배상  : 10일 이내 3,000원 / 초과 1일당 600원   / 한도 100,000원
    const pFine =
      days <= 10 ? 6000 : Math.min(6000 + (days - 10) * 1200, 200000);
    const mFine =
      days <= 10 ? 3000 : Math.min(3000 + (days - 10) * 600, 100000);

    setPersonalFine(pFine);
    setPropertyFine(mFine);
  };

  const reset = () => {
    setDaysInput("");
    setPersonalFine(null);
    setPropertyFine(null);
  };

  const totalFine =
    personalFine !== null && propertyFine !== null
      ? personalFine + propertyFine
      : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="bg-gradient-to-r from-[#0F294A] to-[#1D4E89] px-5 py-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-5 h-5 text-amber-300" />
          <div>
            <h3 className="font-extrabold text-base sm:text-lg leading-tight">
              이륜차보험(오토바이 책임보험) 미가입 과태료 계산기
            </h3>
            <p className="text-xs text-sky-200 mt-0.5">
              미가입 경과일수만 입력하시면 예상 과태료가 자동 산출됩니다.
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* 경과일수 입력 폼 */}
        <form onSubmit={calculate} className="flex flex-wrap items-center gap-2.5">
          <label className="text-sm font-bold text-slate-800">경과일수 :</label>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={9999}
              value={daysInput}
              onChange={(e) => setDaysInput(e.target.value)}
              placeholder="예: 15"
              className="w-28 sm:w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#1D63ED] focus:ring-2 focus:ring-blue-100 outline-none"
            />
            <span className="text-sm font-semibold text-slate-700">일</span>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#1D63ED] hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            계산하기
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
        </form>

        {/* 계산 결과 테이블 */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-center border-collapse">
            <thead>
              <tr className="bg-sky-100 text-[#0F294A] font-bold">
                <th className="py-2.5 px-3 border-b border-r border-slate-200">구분</th>
                <th className="py-2.5 px-3 border-b border-r border-slate-200">담보</th>
                <th className="py-2.5 px-3 border-b border-slate-200">예상 과태료</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  rowSpan={3}
                  className="py-3 px-3 border-r border-slate-200 font-bold text-slate-800 bg-slate-50/70"
                >
                  이륜차오토바이보험
                  <div className="text-xs font-semibold text-[#1D63ED] mt-0.5">[50cc 이상]</div>
                </td>
                <td className="py-2.5 px-3 border-b border-r border-slate-200 font-medium text-slate-700">
                  대인배상 I
                </td>
                <td className="py-2.5 px-3 border-b border-slate-200 font-bold text-slate-900">
                  {personalFine !== null ? `${personalFine.toLocaleString()} 원` : "- 원"}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 border-b border-r border-slate-200 font-medium text-slate-700">
                  대물배상
                </td>
                <td className="py-2.5 px-3 border-b border-slate-200 font-bold text-slate-900">
                  {propertyFine !== null ? `${propertyFine.toLocaleString()} 원` : "- 원"}
                </td>
              </tr>
              <tr className="bg-blue-50/70">
                <td className="py-3 px-3 border-r border-slate-200 font-extrabold text-[#0F294A]">
                  미가입과태료 합계
                </td>
                <td className="py-3 px-3 font-extrabold text-lg text-[#1D63ED]">
                  {totalFine !== null ? `${totalFine.toLocaleString()} 원` : "- 원"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 부과 기준표 */}
        {showTable && (
          <div className="space-y-2">
            <div className="text-xs text-slate-500">
              * 과태료 미납으로 인한 가산세는 따로 확인하셔야 합니다.
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs sm:text-sm text-center border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold">
                    <th className="py-2 px-2.5 border-b border-r border-slate-200">구분</th>
                    <th className="py-2 px-2.5 border-b border-r border-slate-200">담보</th>
                    <th className="py-2 px-2.5 border-b border-r border-slate-200">10일 이내</th>
                    <th className="py-2 px-2.5 border-b border-r border-slate-200">10일 초과 1일당 가산</th>
                    <th className="py-2 px-2.5 border-b border-slate-200">부과한도액</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td rowSpan={2} className="py-2.5 px-2.5 border-r border-slate-200 font-semibold bg-slate-50">
                      이륜차오토바이보험<br />[50cc 이상]
                    </td>
                    <td className="py-2 px-2.5 border-b border-r border-slate-200">대인배상 I</td>
                    <td className="py-2 px-2.5 border-b border-r border-slate-200 font-semibold">6천원</td>
                    <td className="py-2 px-2.5 border-b border-r border-slate-200">초과 1일당 1천2백원</td>
                    <td className="py-2 px-2.5 border-b border-slate-200 font-bold text-rose-600">20만원</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2.5 border-r border-slate-200">대물배상</td>
                    <td className="py-2 px-2.5 border-r border-slate-200 font-semibold">3천원</td>
                    <td className="py-2 px-2.5 border-r border-slate-200">초과 1일당 6백원</td>
                    <td className="py-2 px-2.5 font-bold text-rose-600">10만원</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 법적 주의 문구 */}
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>
            대인배상 I [책임보험] 및 대물배상에 가입하지 않고 운행하는 차량[50cc 이상 이륜자동차 포함]은{" "}
            <strong>500만원 이하의 벌금 또는 1년 이하의 징역처분</strong>을 받게 되오니 반드시 가입하셔야 합니다.
          </p>
        </div>
      </div>
    </div>
  );
}

