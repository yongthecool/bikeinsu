/**
 * 오토바이보험넷(www.bikeinsu.net) 상담신청 이메일 알림 - Google Apps Script
 *
 * [설치 및 배포 방법]
 * 1. https://script.google.com 접속 후 "새 프로젝트" 클릭
 * 2. 기본 코드를 모두 지우고 이 파일의 내용을 그대로 붙여넣기
 * 3. 상단 우측 [배포] -> [새 배포] -> 유형: [웹 앱] 선택
 *    - 다음 사용자 권한으로 실행: "나"
 *    - 액세스 권한이 있는 사용자: "모든 사용자"
 * 4. [배포] 클릭 후 권한 승인 -> 생성된 "웹 앱 URL" 복사
 * 5. 프로젝트의 .env 파일에 GOOGLE_SCRIPT_URL="복사한_URL" 입력
 */

const MAIL_TO = "5990524@naver.com";
const SHARED_SECRET = "bikeinsu-gas-secret-2026"; // .env의 GOOGLE_SCRIPT_SECRET과 동일하게 유지

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");

    if (SHARED_SECRET && data.secret !== SHARED_SECRET) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Unauthorized" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const to = data.to || MAIL_TO;
    const subject = data.subject || "[오토바이보험넷] 신규 상담신청이 접수되었습니다.";
    const htmlBody = data.html || "<p>신규 상담신청이 접수되었습니다.</p>";
    const plainBody = data.text || "신규 상담신청이 접수되었습니다.";

    MailApp.sendEmail({
      to: to,
      subject: subject,
      body: plainBody,
      htmlBody: htmlBody,
      name: "오토바이보험넷",
    });

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, to: to })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// 테스트용 GET 엔드포인트 (웹 앱 URL을 브라우저로 열었을 때 정상 동작 확인용)
function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: "bikeinsu-mailer", target: MAIL_TO })
  ).setMimeType(ContentService.MimeType.JSON);
}

