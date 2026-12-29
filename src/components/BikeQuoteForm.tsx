"use client";

import { useState } from "react";
import { BIKE_FORM_OPTIONS } from "@/lib/constants";
import { submitBikeQuote } from "@/lib/gas-client";
import { trackQuoteSubmittedEvent } from "@/components/VisitTracker";
import { BikeRateResult, lookupBikeRates } from "@/lib/rates";
import QuoteResultModal from "@/components/QuoteResultModal";
import { CheckCircle2, HelpCircle, Send, X } from "lucide-react";

export interface PublicQuoteItem {
  id: number;
  maskedName: string;
  birthYear: string;
  ageLimit: string;
  displacementShort: string;
  usageType: string;
  summary: string;
  status: string;
  createdAt: string;
}

interface BikeQuoteFormProps {
  showMemo?: boolean;
  buttonLabel?: string;
  compact?: boolean;
  onSuccess?: (newQuote: PublicQuoteItem) => void;
}

const TOOLTIPS: Record<string, string> = {
  usageType: "출퇴근·레저용은 '가정용', 음식점 등 자체 배달은 '배달용(비유상)', 퀵서비스·배달대행·렌트는 '퀵서비스용/렌트용(유상)'을 선택하세요.",
  discountGrade: "최초 가입 시 '11Z(신규)'를 선택하세요. 무사고 갱신 시 등급이 올라갑니다.",
  career: "본인 명의 이륜차 또는 자동차 보험 가입 경력 기간을 선택하세요.",
  violation: "최근 2년 내 신호위반·과속 등 법규위반 이력에 따라 선택하세요.",
  propertyDamage: "대물사고 발생 시 할증 기준이 되는 금액입니다. (보통 50만원 또는 200만원 선택)",
};

export default function BikeQuoteForm({
  showMemo = false,
  buttonLabel = "비교견적 신청하기",
  compact = false,
  onSuccess,
}: BikeQuoteFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone1, setPhone1] = useState("010");
  const [phone2, setPhone2] = useState("");
  const [phone3, setPhone3] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [displacement, setDisplacement] = useState(BIKE_FORM_OPTIONS.displacement[0]);
  const [usageType, setUsageType] = useState(BIKE_FORM_OPTIONS.usageType[0]);
  const [discountGrade, setDiscountGrade] = useState(BIKE_FORM_OPTIONS.discountGrade[0]);
  const [career, setCareer] = useState(BIKE_FORM_OPTIONS.career[0]);
  const [violation, setViolation] = useState(BIKE_FORM_OPTIONS.violation[0]);
  const [ageLimit, setAgeLimit] = useState(BIKE_FORM_OPTIONS.ageLimit[0]);
  const [driverLimit, setDriverLimit] = useState(BIKE_FORM_OPTIONS.driverLimit[0]);
  const [propertyDamage, setPropertyDamage] = useState(BIKE_FORM_OPTIONS.propertyDamage[0]);
  const [memo, setMemo] = useState("");
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedSummary, setSubmittedSummary] = useState("");
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [rateResult, setRateResult] = useState<BikeRateResult | null>(null);
  const [resultCustomerName, setResultCustomerName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const fullPhone = `${phone1.trim()}-${phone2.trim()}-${phone3.trim()}`;
    if (!customerName.trim()) {
      setErrorMsg("고객명을 입력해 주세요.");
      return;
    }
    if (phone2.trim().length < 3 || phone3.trim().length < 4) {
      setErrorMsg("휴대폰 번호를 정확히 입력해 주세요.");
      return;
    }
    if (birthDate.replace(/\D/g, "").length < 6) {
      setErrorMsg("생년월일 6자리(예: 810123)를 입력해 주세요.");
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg("개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const [rates, created] = await Promise.all([
        lookupBikeRates({
          birthDate,
          displacement,
          usageType,
          discountGrade,
          career,
          ageLimit,
          driverLimit,
          propertyDamage,
          violationDiscount: violation === "할인적용",
        }),
        submitBikeQuote({
          customerName,
          phone: fullPhone,
          birthDate,
          displacement,
          usageType,
          discountGrade,
          career,
          violation,
          ageLimit,
          driverLimit,
          propertyDamage,
          memo,
        }),
      ]);

      setResultCustomerName(customerName.trim());
      if (rates) {
        setRateResult(rates);
      }

      setSubmittedSummary(created.summary || `${customerName}님 견적 요청이 접수되었습니다.`);
      trackQuoteSubmittedEvent("BIKE");
      if (onSuccess) {
        onSuccess(created);
      }

      // 폼 초기화
      setCustomerName("");
      setPhone2("");
      setPhone3("");
      setBirthDate("");
      setMemo("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = "text-xs font-bold text-slate-700 flex items-center gap-1 mb-1";
  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-[#00388C] focus:ring-2 focus:ring-[#00388C]/15 outline-none transition";

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-3">
        {submittedSummary && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-900 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold">비교견적 신청이 정상 접수되었습니다!</div>
              <div className="text-xs text-emerald-800 mt-0.5">
                접수내역: <strong>{submittedSummary}</strong> — 담당 전문 상담원이 5개 보험사 최저가를 비교하여 빠르게 연락드리겠습니다.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedSummary("")}
              className="text-emerald-600 hover:text-emerald-800"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        <div className={`grid grid-cols-1 ${compact ? "sm:grid-cols-2" : "md:grid-cols-2"} gap-3`}>
          {/* 고객명 */}
          <div>
            <label className={labelClass}>
              고객명 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="홍길동"
              className={inputClass}
              required
            />
          </div>

          {/* 휴대폰 */}
          <div>
            <label className={labelClass}>
              휴대폰 <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="tel"
                maxLength={3}
                value={phone1}
                onChange={(e) => setPhone1(e.target.value.replace(/\D/g, ""))}
                className={`${inputClass} text-center`}
                required
              />
              <input
                type="tel"
                maxLength={4}
                value={phone2}
                onChange={(e) => setPhone2(e.target.value.replace(/\D/g, ""))}
                placeholder="1234"
                className={`${inputClass} text-center`}
                required
              />
              <input
                type="tel"
                maxLength={4}
                value={phone3}
                onChange={(e) => setPhone3(e.target.value.replace(/\D/g, ""))}
                placeholder="5678"
                className={`${inputClass} text-center`}
                required
              />
            </div>
          </div>

          {/* 생년월일 */}
          <div>
            <label className={labelClass}>
              생년월일(만세) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              maxLength={6}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value.replace(/\D/g, ""))}
              placeholder="예) 810123"
              className={inputClass}
              required
            />
          </div>

          {/* 배기량 */}
          <div>
            <label className={labelClass}>배기량</label>
            <select
              value={displacement}
              onChange={(e) => setDisplacement(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.displacement.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 용도구분 */}
          <div>
            <label className={labelClass} title={TOOLTIPS.usageType}>
              용도구분
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            </label>
            <select
              value={usageType}
              onChange={(e) => setUsageType(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.usageType.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 할인할증 */}
          <div>
            <label className={labelClass} title={TOOLTIPS.discountGrade}>
              할인할증
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            </label>
            <select
              value={discountGrade}
              onChange={(e) => setDiscountGrade(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.discountGrade.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 가입경력 */}
          <div>
            <label className={labelClass} title={TOOLTIPS.career}>
              가입경력
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            </label>
            <select
              value={career}
              onChange={(e) => setCareer(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.career.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 법규위반 */}
          <div>
            <label className={labelClass} title={TOOLTIPS.violation}>
              법규위반
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            </label>
            <select
              value={violation}
              onChange={(e) => setViolation(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.violation.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 연령한정 */}
          <div>
            <label className={labelClass}>연령한정</label>
            <select
              value={ageLimit}
              onChange={(e) => setAgeLimit(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.ageLimit.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 운전자한정 */}
          <div>
            <label className={labelClass}>운전자한정</label>
            <select
              value={driverLimit}
              onChange={(e) => setDriverLimit(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.driverLimit.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 물적사고할증 */}
          <div>
            <label className={labelClass} title={TOOLTIPS.propertyDamage}>
              물적사고할증
              <HelpCircle className="w-3.5 h-3.5 text-slate-400 cursor-help" />
            </label>
            <select
              value={propertyDamage}
              onChange={(e) => setPropertyDamage(e.target.value)}
              className={inputClass}
            >
              {BIKE_FORM_OPTIONS.propertyDamage.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* 개인정보동의 */}
          <div className="flex items-end pb-1">
            <div className="w-full flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyAgreed}
                  onChange={(e) => setPrivacyAgreed(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#1D63ED]"
                />
                개인정보 수집·이용 동의
              </label>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="text-[11px] text-[#1D63ED] underline hover:text-blue-800"
              >
                내용보기
              </button>
            </div>
          </div>
        </div>

        {/* 상담내용 (상세 페이지용) */}
        {showMemo && (
          <div>
            <label className={labelClass}>아래에 상담내용을 간단히 적어주세요 (선택)</label>
            <textarea
              rows={3}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="예: 차대번호 신규 가입 예정입니다 / 책임보험+대물2천 견적 부탁드립니다."
              className={inputClass}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-xl bg-[#00388C] hover:bg-[#001C54] text-white font-extrabold text-base shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting ? "견적 접수 중..." : buttonLabel}
        </button>
      </form>

      {/* 실시간 비교견적 결과 모달 (A~D사 최저가 비교표) */}
      {rateResult && (
        <QuoteResultModal
          result={rateResult}
          customerName={resultCustomerName}
          onClose={() => setRateResult(null)}
        />
      )}

      {/* 개인정보 수집·이용 동의 모달 */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">개인정보 수집 및 이용 동의</h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed space-y-2 max-h-64 overflow-y-auto bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p>
                <strong>1. 수집 목적:</strong> 오토바이보험 및 자동차보험 비교견적 산출 및 전문 상담 안내
              </p>
              <p>
                <strong>2. 수집 항목:</strong> 성명, 휴대폰번호, 생년월일, 차량/이륜차 가입조건 정보
              </p>
              <p>
                <strong>3. 보유 및 이용 기간:</strong> 상담 완료 후 1년 또는 정보주체 삭제 요청 시 즉시 파기
              </p>
              <p>
                <strong>4. 동의 거부 권리:</strong> 귀하는 개인정보 수집·이용에 거부할 권리가 있으나, 미동의 시 비교견적 상담이 제한될 수 있습니다.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPrivacyAgreed(true);
                  setShowPrivacyModal(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#1D63ED] text-white text-xs font-bold hover:bg-blue-700"
              >
                동의하고 닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

