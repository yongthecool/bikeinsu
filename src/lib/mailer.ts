import nodemailer from "nodemailer";

const DEFAULT_MAIL_TO = "5990524@naver.com";

function escapeHtml(text: string | null | undefined): string {
  if (!text) return "-";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br />");
}

function formatKstNow(): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

/**
 * 1순위: Google Apps Script 웹 앱(HTTP POST) 발송
 * 2순위: 네이버 SMTP(nodemailer) 발송 (GOOGLE_SCRIPT_URL 미설정 시)
 */
async function dispatchEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  const gasUrl = process.env.GOOGLE_SCRIPT_URL?.trim();

  // 1) Google Apps Script 방식
  if (gasUrl) {
    try {
      const secret = process.env.GOOGLE_SCRIPT_SECRET || "bikeinsu-gas-secret-2026";
      const res = await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, to, subject, html, text }),
        redirect: "follow",
      });

      const bodyText = await res.text();
      if (!res.ok) {
        console.error("[MAILER:GAS] HTTP 오류:", res.status, bodyText.slice(0, 200));
        return false;
      }

      try {
        const parsed = JSON.parse(bodyText) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          console.error("[MAILER:GAS] 스크립트 오류:", parsed.error);
          return false;
        }
      } catch {
        // JSON이 아니어도 200 OK면 정상 처리로 간주
      }
      return true;
    } catch (error) {
      console.error("[MAILER:GAS] 발송 실패:", error);
      return false;
    }
  }

  // 2) SMTP 폴백 방식 (네이버 SMTP 등)
  const host = process.env.SMTP_HOST || "smtp.naver.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!user || !pass) {
    console.warn(
      `[MAILER] GOOGLE_SCRIPT_URL 또는 SMTP 설정이 없어 이메일 발송을 건너뜁니다. (수신예정: ${to})`
    );
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    const from = process.env.SMTP_FROM || user || DEFAULT_MAIL_TO;
    await transporter.sendMail({
      from: `"오토바이보험넷" <${from}>`,
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (error) {
    console.error("[MAILER:SMTP] 발송 실패:", error);
    return false;
  }
}

export interface BikeQuoteMailPayload {
  id: number;
  customerName: string;
  phone: string;
  birthDate: string;
  displacement: string;
  usageType: string;
  discountGrade: string;
  career: string;
  violation: string;
  ageLimit: string;
  driverLimit: string;
  propertyDamage: string;
  memo?: string | null;
}

export async function sendBikeQuoteEmail(quote: BikeQuoteMailPayload): Promise<boolean> {
  const to = process.env.MAIL_TO || DEFAULT_MAIL_TO;
  const subject = `[오토바이보험넷] 오토바이 비교견적 신청 - ${quote.customerName} (${quote.phone})`;
  const nowStr = formatKstNow();

  const text = [
    `[오토바이보험넷] 오토바이 비교견적 신청 (#${quote.id})`,
    `접수일시: ${nowStr}`,
    `고객명: ${quote.customerName}`,
    `휴대폰: ${quote.phone}`,
    `생년월일: ${quote.birthDate}`,
    `배기량: ${quote.displacement}`,
    `용도구분: ${quote.usageType}`,
    `할인할증: ${quote.discountGrade}`,
    `가입경력: ${quote.career}`,
    `법규위반: ${quote.violation}`,
    `연령한정: ${quote.ageLimit}`,
    `운전자한정: ${quote.driverLimit}`,
    `물적사고할증: ${quote.propertyDamage}`,
    `상담내용: ${quote.memo || "-"}`,
  ].join("\n");

  const html = `
    <div style="font-family:'Malgun Gothic',sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#001C54;color:#ffffff;padding:20px 24px;border-bottom:3px solid #EB3300;">
        <h2 style="margin:0;font-size:18px;">오토바이보험 실시간 비교견적 신청 접수</h2>
        <p style="margin:6px 0 0;font-size:12px;color:#cbd5e1;">접수번호 #${quote.id} · 접수일시 ${nowStr}</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;width:130px;">고객명</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.customerName)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">휴대폰</td><td style="padding:8px 10px;border:1px solid #e2e8f0;"><a href="tel:${escapeHtml(quote.phone)}" style="color:#00388C;font-weight:bold;text-decoration:none;">${escapeHtml(quote.phone)}</a></td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">생년월일</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.birthDate)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">배기량</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.displacement)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">용도구분</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.usageType)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">할인할증</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.discountGrade)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">가입경력</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.career)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">법규위반</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.violation)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">연령한정</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.ageLimit)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">운전자한정</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.driverLimit)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">물적사고할증</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.propertyDamage)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">상담내용</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.memo)}</td></tr>
        </table>
      </div>
    </div>
  `;

  return dispatchEmail({ to, subject, html, text });
}

export interface CarQuoteMailPayload {
  id: number;
  customerName: string;
  phone: string;
  birthDate: string;
  carModel?: string | null;
  carNumber?: string | null;
  expiryDate?: string | null;
  memo?: string | null;
}

export async function sendCarQuoteEmail(quote: CarQuoteMailPayload): Promise<boolean> {
  const to = process.env.MAIL_TO || DEFAULT_MAIL_TO;
  const subject = `[오토바이보험넷] 자동차보험 비교견적 신청 - ${quote.customerName} (${quote.phone})`;
  const nowStr = formatKstNow();

  const text = [
    `[오토바이보험넷] 자동차보험 비교견적 신청 (#${quote.id})`,
    `접수일시: ${nowStr}`,
    `고객명: ${quote.customerName}`,
    `휴대폰: ${quote.phone}`,
    `생년월일: ${quote.birthDate}`,
    `차종/배기량: ${quote.carModel || "-"}`,
    `차량번호: ${quote.carNumber || "-"}`,
    `만기일/예정일: ${quote.expiryDate || "-"}`,
    `상담내용: ${quote.memo || "-"}`,
  ].join("\n");

  const html = `
    <div style="font-family:'Malgun Gothic',sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#001C54;color:#ffffff;padding:20px 24px;border-bottom:3px solid #EB3300;">
        <h2 style="margin:0;font-size:18px;">자동차보험 비교견적 신청 접수</h2>
        <p style="margin:6px 0 0;font-size:12px;color:#cbd5e1;">접수번호 #${quote.id} · 접수일시 ${nowStr}</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;width:130px;">고객명</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.customerName)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">휴대폰</td><td style="padding:8px 10px;border:1px solid #e2e8f0;"><a href="tel:${escapeHtml(quote.phone)}" style="color:#00388C;font-weight:bold;text-decoration:none;">${escapeHtml(quote.phone)}</a></td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">생년월일</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.birthDate)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">차종/배기량</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.carModel)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">차량번호</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.carNumber)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">만기일/예정일</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.expiryDate)}</td></tr>
          <tr><td style="padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;font-weight:bold;">상담내용</td><td style="padding:8px 10px;border:1px solid #e2e8f0;">${escapeHtml(quote.memo)}</td></tr>
        </table>
      </div>
    </div>
  `;

  return dispatchEmail({ to, subject, html, text });
}
