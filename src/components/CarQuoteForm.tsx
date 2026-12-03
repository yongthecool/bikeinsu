"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export default function CarQuoteForm() {
  const [customerName, setCustomerName] = useState("");
  const [phone1, setPhone1] = useState("010");
  const [phone2, setPhone2] = useState("");
  const [phone3, setPhone3] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carNumber, setCarNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [memo, setMemo] = useState("");
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const fullPhone = `${phone1.trim()}-${phone2.trim()}-${phone3.trim()}`;
    if (!customerName.trim() || phone2.length < 3 || phone3.length < 4 || birthDate.length < 6) {
      setErrorMsg("고객명, 휴대폰 번호, 생년월일 6자리를 정확히 입력해 주세요.");
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg("개인정보 수집 및 이용에 동의해 주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes/car", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone: fullPhone,
          birthDate,
          carModel,
          carNumber,
          expiryDate,
          memo,
          privacyAgreed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "신청 중 오류가 발생했습니다.");
        return;
      }
      setDone(true);
      setCustomerName("");
      setPhone2("");
      setPhone3("");
      setBirthDate("");
      setCarModel("");
      setCarNumber("");
      setExpiryDate("");
      setMemo("");
    } catch {
      setErrorMsg("네트워크 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#1D63ED] focus:ring-2 focus:ring-blue-100 outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {done && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold">자동차보험 비교견적 신청이 접수되었습니다!</div>
            <p className="text-xs text-emerald-800 mt-0.5">
              전문 상담원이 9개 보험사 비교 후 최적의 자동차보험사로 빠르게 안내해 드리겠습니다.
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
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

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            휴대폰 번호 <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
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

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            생년월일 (6자리) <span className="text-rose-500">*</span>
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

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">차종 / 배기량</label>
          <input
            type="text"
            value={carModel}
            onChange={(e) => setCarModel(e.target.value)}
            placeholder="예) 그랜저 2.5 / 쏘렌토 하이브리드"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">차량번호 (선택)</label>
          <input
            type="text"
            value={carNumber}
            onChange={(e) => setCarNumber(e.target.value)}
            placeholder="예) 123가 4567"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">만기일 / 가입예정일</label>
          <input
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">상담 요청 내용</label>
        <textarea
          rows={3}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="운전자 범위, 블랙박스/마일리지 특약 등 원하시는 조건을 남겨주세요."
          className={inputClass}
        />
      </div>

      <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
        <input
          type="checkbox"
          checked={privacyAgreed}
          onChange={(e) => setPrivacyAgreed(e.target.checked)}
          className="w-4 h-4 accent-[#1D63ED]"
        />
        개인정보 수집 및 이용에 동의합니다. (자동차보험 비교견적 및 상담 안내 목적)
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-[#1D63ED] hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-base shadow-md flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {submitting ? "견적 신청 중..." : "자동차보험 비교견적 신청하기"}
      </button>
    </form>
  );
}

