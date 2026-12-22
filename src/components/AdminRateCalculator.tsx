"use client";

import { useState, useEffect, useCallback } from "react";
import { BIKE_FORM_OPTIONS } from "@/lib/constants";
import {
  AccidentHistoryType,
  BikeRateResult,
  CoverageTable,
  RateLookupInput,
  calculateAgeFromBirthDate,
  lookupBikeRates,
} from "@/lib/rates";
import { Calculator, ShieldPlus, ArrowLeft, HelpCircle, RotateCcw } from "lucide-react";

interface AdminRateCalculatorProps {
  initialInput?: Partial<RateLookupInput> | null;
  customerLabel?: string;
  onReset?: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();
const MODEL_YEARS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR - i); // 올해 ~ -10년
const ACCIDENT_OPTIONS: AccidentHistoryType[] = [
  "기본",
  "3년이상 무사고",
  "3년사고유 & 1년사고무",
  "3년사고유 & 1년사고유",
];

const ADMIN_DISPLACEMENT_OPTIONS = [
  "소형A / 50cc 미만",
  "소형B / 50cc~100cc이하",
  "중형 / 101cc~250cc 이하",
  "대형 / 250cc 초과",
  "소형A / 4KW 이하 (전기)",
  "소형B / 4KW초과~11KW이하 (전기)",
  "중형 / 11KW초과~15KW이하 (전기)",
  "대형 / 15KW 초과 (전기)",
];

function normalizeAdminDisplacement(raw?: string): string {
  if (!raw) return ADMIN_DISPLACEMENT_OPTIONS[0];
  if (ADMIN_DISPLACEMENT_OPTIONS.includes(raw)) return raw;
  if (raw.includes("전기") || raw.includes("KW")) {
    if (raw.includes("소형A") || raw.includes("4KW 이하")) return ADMIN_DISPLACEMENT_OPTIONS[4];
    if (raw.includes("소형B") || raw.includes("11KW")) return ADMIN_DISPLACEMENT_OPTIONS[5];
    if (raw.includes("대형") || raw.includes("15KW 초과")) return ADMIN_DISPLACEMENT_OPTIONS[7];
    return ADMIN_DISPLACEMENT_OPTIONS[6];
  }
  if (raw.includes("50cc 미만") || raw.includes("소형A")) return ADMIN_DISPLACEMENT_OPTIONS[0];
  if (raw.includes("50cc~100cc") || raw.includes("소형B")) return ADMIN_DISPLACEMENT_OPTIONS[1];
  if (raw.includes("260cc 초과") || raw.includes("250cc 초과") || raw.includes("대형")) {
    return ADMIN_DISPLACEMENT_OPTIONS[3];
  }
  return ADMIN_DISPLACEMENT_OPTIONS[2];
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
  onReset,
}: AdminRateCalculatorProps) {
  const [birthDate, setBirthDate] = useState(initialInput?.birthDate || "810123");
  const [displacement, setDisplacement] = useState(
    normalizeAdminDisplacement(initialInput?.displacement)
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
  const [violationDiscount, setViolationDiscount] = useState(false);
  const [ageLimit, setAgeLimit] = useState(
    initialInput?.ageLimit || BIKE_FORM_OPTIONS.ageLimit[0]
  );
  const [driverLimit, setDriverLimit] = useState(
    initialInput?.driverLimit || BIKE_FORM_OPTIONS.driverLimit[0]
  );
  const [propertyDamage, setPropertyDamage] = useState(
    initialInput?.propertyDamage || BIKE_FORM_OPTIONS.propertyDamage[0]
  );

  // 관리자 전용 추가 옵션 3종
  const [modelYear, setModelYear] = useState<number>(initialInput?.modelYear || CURRENT_YEAR);
  const [accidentHistory, setAccidentHistory] = useState<AccidentHistoryType>(
    initialInput?.accidentHistory || "기본"
  );
  const [dbUnder120cc, setDbUnder120cc] = useState<boolean>(
    Boolean(initialInput?.dbUnder120cc)
  );

  const [validationError, setValidationError] = useState("");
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
        displacement: normalizeAdminDisplacement(initialInput.displacement),
        usageType: initialInput.usageType || BIKE_FORM_OPTIONS.usageType[0],
        discountGrade: initialInput.discountGrade || BIKE_FORM_OPTIONS.discountGrade[0],
        career: initialInput.career || BIKE_FORM_OPTIONS.career[0],
        ageLimit: initialInput.ageLimit || BIKE_FORM_OPTIONS.ageLimit[0],
        driverLimit: initialInput.driverLimit || BIKE_FORM_OPTIONS.driverLimit[0],
        propertyDamage: initialInput.propertyDamage || BIKE_FORM_OPTIONS.propertyDamage[0],
        violationDiscount: Boolean(initialInput.violationDiscount),
        modelYear: initialInput.modelYear || CURRENT_YEAR,
        accidentHistory: initialInput.accidentHistory || "기본",
        dbUnder120cc: Boolean(initialInput.dbUnder120cc),
      };
      setBirthDate(next.birthDate);
      setDisplacement(next.displacement);
      setUsageType(next.usageType);
      setDiscountGrade(next.discountGrade);
      setCareer(next.career);
      setAgeLimit(next.ageLimit);
      setDriverLimit(next.driverLimit);
      setPropertyDamage(next.propertyDamage);
      setViolationDiscount(Boolean(next.violationDiscount));
      setModelYear(next.modelYear || CURRENT_YEAR);
      setAccidentHistory(next.accidentHistory || "기본");
      setDbUnder120cc(Boolean(next.dbUnder120cc));
      runLookup(next);
    }
  }, [initialInput, runLookup]);

  const validateCareerGrade = (): string => {
    const gradeMatch = discountGrade.toLowerCase().match(/1([1-9])z/);
    const gradeNum = gradeMatch ? Number(`1${gradeMatch[1]}`) : 11;
    if (career === "1년미만" && gradeNum >= 12) {
      return "경력 1년미만은 11Z 할인할증만 선택하실 수 있습니다.";
    }
    if (career === "2년미만" && gradeNum >= 13) {
      return "경력 2년미만은 12Z 할인할증 이하만 선택하실 수 있습니다.";
    }
    if (career === "3년미만" && gradeNum >= 14) {
      return "경력 3년미만은 13Z 할인할증 이하만 선택하실 수 있습니다.";
    }
    return "";
  };

  const handleReset = () => {
    setBirthDate("");
    setDisplacement(ADMIN_DISPLACEMENT_OPTIONS[0]);
    setUsageType(BIKE_FORM_OPTIONS.usageType[0]);
    setDiscountGrade(BIKE_FORM_OPTIONS.discountGrade[0]);
    setCareer(BIKE_FORM_OPTIONS.career[0]);
    setViolationDiscount(false);
    setAgeLimit(BIKE_FORM_OPTIONS.ageLimit[0]);
    setDriverLimit(BIKE_FORM_OPTIONS.driverLimit[0]);
    setPropertyDamage(BIKE_FORM_OPTIONS.propertyDamage[0]);
    setModelYear(CURRENT_YEAR);
    setAccidentHistory("기본");
    setDbUnder120cc(false);
    setValidationError("");
    setResult(null);
    setShowJaso(false);
    onReset?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (birthDate.replace(/\D/g, "").length < 6) {
      setValidationError("올바른 형식의 생년월일 6자리(예: 810123)를 입력해 주세요.");
      return;
    }

    const cgErr = validateCareerGrade();
    if (cgErr) {
      setValidationError(cgErr);
      return;
    }

    runLookup({
      birthDate,
      displacement,
      usageType,
      discountGrade,
      career,
      ageLimit,
      driverLimit,
      propertyDamage,
      violationDiscount,
      modelYear,
      accidentHistory,
      dbUnder120cc,
    });
  };

  const agePreview =
    birthDate.replace(/\D/g, "").length >= 6
      ? calculateAgeFromBirthDate(birthDate)
      : null;

  const now = new Date();
  const baseDateLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ~ 1년`;
  const violationPeriodLabel = `법규위반 ${String(now.getFullYear() - 2).slice(2)}년5월1일~${String(now.getFullYear()).slice(2)}년4월30일`;
  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 outline-none focus:border-[#00388C]";

  return (
    <div className="space-y-6">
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
          <div className="flex items-center gap-2">
            {customerLabel && (
              <span className="px-3 py-1 rounded-full bg-[#E6EEFB] text-[#00388C] text-xs font-extrabold">
                조회 대상: {customerLabel}
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
          </div>
        </div>

        {validationError && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
            {validationError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

              {/* 배기량 (전기오토바이 포함) */}
              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5">
                  배기량
                </label>
                <select
                  value={displacement}
                  onChange={(e) => setDisplacement(e.target.value)}
                  className={`col-span-7 ${selectClass}`}
                >
                  {ADMIN_DISPLACEMENT_OPTIONS.map((opt) => (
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
                  value={violationDiscount ? "할인적용" : "기본"}
                  onChange={(e) => setViolationDiscount(e.target.value === "할인적용")}
                  className={`col-span-7 ${selectClass} ${!violationDiscount ? "font-bold text-[#EB3300]" : ""}`}
                >
                  <option value="기본">{violationPeriodLabel}</option>
                  <option value="할인적용">할인적용 (-0.6%)</option>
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

              {/* 1. 년식(메리츠, KB) */}
              <div className="grid grid-cols-12 items-center gap-2">
                <label
                  className="col-span-5 text-xs font-bold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2.5 flex items-center justify-between"
                  title="KB: 올해100% / -1년98% / -2년95% / -3년94% / -4~6년92% / -7년이하91% | 메리츠: 0~4년100% / 5~7년86.8% / 8년이하82.8%"
                >
                  <span>년식(메리츠,KB)</span>
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </label>
                <select
                  value={modelYear}
                  onChange={(e) => setModelYear(Number(e.target.value))}
                  className={`col-span-7 ${selectClass} font-semibold`}
                >
                  {MODEL_YEARS.map((y) => (
                    <option key={y} value={y}>{y}년</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. KB, DB, 메리츠 사고이력 + 3. 동부화재 101cc~120cc 이하 */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div
                className="md:col-span-2 text-xs font-extrabold text-[#001C54] bg-[#F0F4FA] rounded-lg px-3 py-2 text-center flex items-center justify-center gap-1"
                title="3년무사고: KB 95.8% / 동부 91.1% / 메리츠 92% | 3년사고유&1년무: KB 111% / 동부 121% / 메리츠 124% | 3년사고유&1년유: KB 140% / 동부 158% / 메리츠 152%"
              >
                <span>KB,DB,메리츠</span>
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="md:col-span-7 flex flex-wrap gap-x-4 gap-y-2">
                {ACCIDENT_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="accidentHistory"
                      value={opt}
                      checked={accidentHistory === opt}
                      onChange={() => setAccidentHistory(opt)}
                      className="w-4 h-4 accent-[#00388C]"
                    />
                    {opt}
                  </label>
                ))}
              </div>

              <div
                className="md:col-span-3 md:border-l md:border-slate-200 md:pl-3"
                title="동부화재 101cc~120cc 이하의 보험료는 120cc초과 보험료의 88.4%가 반영됩니다."
              >
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#001C54] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dbUnder120cc}
                    onChange={(e) => setDbUnder120cc(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#00388C]"
                  />
                  <span>
                    동부화재
                    <span className="block text-[11px] font-semibold text-slate-600">
                      101cc~120cc 이하 (88.4%)
                    </span>
                  </span>
                </label>
              </div>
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
