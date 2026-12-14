"use client";

import { useState, useEffect, useCallback } from "react";
import { BIKE_FORM_OPTIONS } from "@/lib/constants";
import {
  BikeRateResult,
  CoverageTable,
  RateLookupInput,
  calculateAgeFromBirthDate,
  lookupBikeRates,
} from "@/lib/rates";
import { Calculator, ShieldPlus, ArrowLeft } from "lucide-react";

interface AdminRateCalculatorProps {
  initialInput?: Partial<RateLookupInput> | null;
  customerLabel?: string;
}

function AdminCoverageTable({
  table,
  accent,
}: {
  table: CoverageTable;
  accent: "basic" | "infinite" | "jaso";
}) {
  const headerClass =
    accent === "jaso"
      ? "bg-[#FEF3C7] text-[#001C54] border-b border-amber-200"
      : accent === "infinite"
        ? "bg-[#E6EEFB] text-[#001C54] border-b border-[#00388C]/20"
        : "bg-slate-100 text-[#001C54] border-b border-slate-200";

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
      <div className={`px-3 py-2 text-center font-extrabold text-sm ${headerClass}`}>
        {table.title}
      </div>
      <table className="w-full text-xs sm:text-sm text-center border-collapse">
        <thead>
          <tr className="bg-[#F8FAFC] text-[#00388C] text-xs font-bold border-b border-slate-200">
            <th className="py-2 px-2 w-20 border-r border-slate-100">보험사</th>
            <th className="py-2 px-2 border-r border-slate-100">보험가격</th>
            <th className="py-2 px-2">최저가비교</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.rows.map((row, idx) => (
            <tr
              key={`${row.label}-${idx}`}
              className={idx === 0 ? "bg-[#F0F4FA] font-extrabold" : "hover:bg-slate-50"}
            >
              <td className="py-2 px-2 border-r border-slate-100 font-extrabold text-[#001C54]">
                {row.label}
              </td>
              <td className="py-2 px-2 border-r border-slate-100 font-bold text-slate-900">
                {row.price.toLocaleString()} 원
              </td>
              <td className="py-2 px-2">
                {idx === 0 ? (
                  <span className="text-[#EB3300] font-extrabold">&lt;--- 최저가</span>
                ) : (
                  <span className="text-slate-600 font-medium">
                    + {row.diff.toLocaleString()} 원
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

export default function AdminRateCalculator({
  initialInput,
  customerLabel,
}: AdminRateCalculatorProps) {
  const [birthDate, setBirthDate] = useState(initialInput?.birthDate || "810123");
  const [displacement, setDisplacement] = useState(
    initialInput?.displacement || BIKE_FORM_OPTIONS.displacement[0]
  );
  const [usageType, setUsageType] = useState(
    initialInput?.usageType || BIKE_FORM_OPTIONS.usageType[0]
  );
  const [discountGrade, setDiscountGrade] = useState(
    initialInput?.discountGrade || BIKE_FORM_OPTIONS.discountGrade[0]
  );
  const [career, setCareer] = useState(
    initialInput?.career || BIKE_FORM_OPTIONS.career[0]
  );
  const [violation, setViolation] = useState(BIKE_FORM_OPTIONS.violation[0]);
  const [ageLimit, setAgeLimit] = useState(
    initialInput?.ageLimit || BIKE_FORM_OPTIONS.ageLimit[0]
  );
  const [driverLimit, setDriverLimit] = useState(
    initialInput?.driverLimit || BIKE_FORM_OPTIONS.driverLimit[0]
  );
  const [propertyDamage, setPropertyDamage] = useState(
    initialInput?.propertyDamage || BIKE_FORM_OPTIONS.propertyDamage[0]
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BikeRateResult | null>(null);
  const [showJaso, setShowJaso] = useState(false);

  const runLookup = useCallback(async (input: RateLookupInput) => {
    setLoading(true);
    try {
      const res = await lookupBikeRates(input, { revealInsurer: true });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialInput) {
      const next: RateLookupInput = {
        birthDate: initialInput.birthDate || "810123",
        displacement: initialInput.displacement || BIKE_FORM_OPTIONS.displacement[0],
        usageType: initialInput.usageType || BIKE_FORM_OPTIONS.usageType[0],
        discountGrade: initialInput.discountGrade || BIKE_FORM_OPTIONS.discountGrade[0],
        career: initialInput.career || BIKE_FORM_OPTIONS.career[0],
        ageLimit: initialInput.ageLimit || BIKE_FORM_OPTIONS.ageLimit[0],
        driverLimit: initialInput.driverLimit || BIKE_FORM_OPTIONS.driverLimit[0],
        propertyDamage: initialInput.propertyDamage || BIKE_FORM_OPTIONS.propertyDamage[0],
      };
      setBirthDate(next.birthDate);
      setDisplacement(next.displacement);
      setUsageType(next.usageType);
      setDiscountGrade(next.discountGrade);
      setCareer(next.career);
      setAgeLimit(next.ageLimit);
      setDriverLimit(next.driverLimit);
      setPropertyDamage(next.propertyDamage);
      runLookup(next);
    }
  }, [initialInput, runLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup({
      birthDate,
      displacement,
      usageType,
      discountGrade,
      career,
      ageLimit,
      driverLimit,
      propertyDamage,
    });
  };

  const agePreview = birthDate.replace(/\D/g, "").length >= 6
    ? calculateAgeFromBirthDate(birthDate)
    : null;

  const now = new Date();
  const baseDateLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ~ 1년`;
  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-[#00388C]";

  return (
    <div className="space-y-6">
      {/* 조건 입력 폼 (첨부파일 관리자 산출기 레이아웃) */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#00388C]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#001C54]">
              관리자 전용 5개 보험사 실명 비교견적 산출
            </h2>
          </div>
          {customerLabel && (
            <span className="px-3 py-1 rounded-full bg-[#E6EEFB] text-[#00388C] text-xs font-extrabold">
              조회 대상: {customerLabel}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 생년월일 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                생년월일 {agePreview ? `(만 ${agePreview}세)` : ""}
              </label>
              <input
                type="text"
                maxLength={8}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value.replace(/\D/g, ""))}
                placeholder="810123"
                className={`col-span-7 ${selectClass} font-bold`}
                required
              />
            </div>

            {/* 배기량 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                배기량
              </label>
              <select
                value={displacement}
                onChange={(e) => setDisplacement(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.displacement.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 용도구분 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                용도구분
              </label>
              <select
                value={usageType}
                onChange={(e) => setUsageType(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.usageType.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 할인할증 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                할인할증
              </label>
              <select
                value={discountGrade}
                onChange={(e) => setDiscountGrade(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.discountGrade.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 가입경력 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                가입경력
              </label>
              <select
                value={career}
                onChange={(e) => setCareer(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.career.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 법규위반 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                법규위반
              </label>
              <select
                value={violation}
                onChange={(e) => setViolation(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.violation.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 연령한정 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                연령한정
              </label>
              <select
                value={ageLimit}
                onChange={(e) => setAgeLimit(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.ageLimit.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 운전자한정 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                운전자한정
              </label>
              <select
                value={driverLimit}
                onChange={(e) => setDriverLimit(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.driverLimit.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 물적사고할증 */}
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                물적사고할증
              </label>
              <select
                value={propertyDamage}
                onChange={(e) => setPropertyDamage(e.target.value)}
                className={`col-span-7 ${selectClass}`}
              >
                {BIKE_FORM_OPTIONS.propertyDamage.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 우측 보험료산출 대형 버튼 */}
          <div className="lg:col-span-2 flex">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[56px] rounded-xl bg-[#001C54] hover:bg-[#00388C] text-white font-extrabold text-base shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? "산출 중..." : "보험료산출"}
            </button>
          </div>
        </div>
      </form>

      {/* 실명 비교견적 결과 영역 */}
      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <div className="text-sm font-extrabold text-[#001C54]">
                기준일 : {baseDateLabel}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{result.matchedCondition}</div>
            </div>

            <button
              type="button"
              onClick={() => setShowJaso((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00388C] hover:bg-[#001C54] text-white text-sm font-extrabold transition-colors cursor-pointer"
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              {result.basicTables.map((t) => (
                <AdminCoverageTable key={t.title} table={t} accent="basic" />
              ))}
            </div>
            <div className="space-y-4">
              {(showJaso ? result.jasoTables : result.infiniteTables).map((t) => (
                <AdminCoverageTable
                  key={t.title}
                  table={t}
                  accent={showJaso ? "jaso" : "infinite"}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

