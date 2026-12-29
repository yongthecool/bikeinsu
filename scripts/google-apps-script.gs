/**
 * 오토바이보험넷(www.bikeinsu.net) 무료 통합 백엔드 - Google Apps Script + Google Sheets
 * 비용 0원으로 GitHub Pages 정적 사이트에서 아래 기능을 모두 지원합니다:
 *  1) 오토바이/자동차 비교견적 신청 저장 + 5990524@naver.com 이메일 자동 발송
 *  2) 개인정보 보호: 견적 DB 최대 100건만 유지, 이전 데이터 자동 삭제
 *  3) 상담일 다음날 자정(KST) 이후 '견적요청' -> '상담완료' 자동 표시
 *  4) 게시판(공지사항 / 질문과답변 / 오토바이보험정보) 실시간 작성 · 관리자 답변 · 관리자 삭제
 *
 * [설치 및 업데이트 방법]
 * 1. https://script.google.com 에서 기존 '오토바이보험넷 메일전송' 프로젝트 열기
 * 2. 기존 코드를 모두 지우고 이 파일 전체를 붙여넣기 후 저장(Ctrl+S)
 * 3. 우측 상단 [배포] -> [배포 관리] -> 연필(수정) 아이콘 -> 버전: [새 버전] 선택 -> [배포]
 *    (새로 배포할 경우: [배포] -> [새 배포] -> 유형: 웹 앱 -> 실행: 나, 액세스: 모든 사용자)
 */

const MAIL_TO = "5990524@naver.com";
const ADMIN_ID = "admin";
const ADMIN_PASSWORD = "bikeinsu2026!"; // 필요 시 원하는 비밀번호로 변경하세요
const MAX_QUOTES_RETAINED = 100;
const DEFAULT_VISIT_LOG_RETENTION_DAYS = 30;
const MAX_VISIT_LOGS_RETAINED = 3000;
const GITHUB_REPO = "yongthecool/bikeinsu";

/**
 * 새 글 등록/답변/삭제 시 GitHub Actions 정적 SEO 재빌드를 자동 트리거합니다.
 * (Apps Script 프로젝트 설정 -> 스크립트 속성 -> GITHUB_TOKEN 등록 시 자동 작동)
 */
function triggerGithubSeoRebuild(reason) {
  try {
    const token = PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
    if (!token) return;
    UrlFetchApp.fetch("https://api.github.com/repos/" + GITHUB_REPO + "/dispatches", {
      method: "post",
      contentType: "application/json",
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      payload: JSON.stringify({
        event_type: "posts-updated",
        client_payload: { reason: reason || "post-change", at: new Date().toISOString() },
      }),
      muteHttpExceptions: true,
    });
  } catch (err) {
    // 트리거 실패가 게시글 등록/수정 자체를 막지 않도록 무시
  }
}

function getOrCreateSpreadsheet() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty("BIKEINSU_SS_ID");
  let ss = null;

  if (ssId) {
    try {
      ss = SpreadsheetApp.openById(ssId);
    } catch (e) {
      ss = null;
    }
  }
  if (!ss) {
    ss = SpreadsheetApp.create("오토바이보험넷_DB");
    props.setProperty("BIKEINSU_SS_ID", ss.getId());
  }

  ensureSheet(ss, "bike_quotes", [
    "id", "customerName", "phone", "birthDate", "displacement", "usageType",
    "discountGrade", "career", "violation", "ageLimit", "driverLimit",
    "propertyDamage", "memo", "status", "createdAt"
  ]);
  ensureSheet(ss, "car_quotes", [
    "id", "customerName", "phone", "birthDate", "carModel", "carNumber",
    "expiryDate", "memo", "status", "createdAt"
  ]);
  ensureSheet(ss, "posts", [
    "id", "boardType", "title", "content", "authorName", "views",
    "answer", "answeredAt", "createdAt"
  ]);
  ensureSheet(ss, "visit_logs", [
    "id", "visitedAt", "createdAtIso", "path", "pageTitle",
    "referrer", "referrerHost", "userAgent", "deviceType",
    "ipMasked", "ipMode", "isBot", "botName"
  ]);

  return ss;
}

function getVisitRetentionDays() {
  const props = PropertiesService.getScriptProperties();
  const val = Number(props.getProperty("VISIT_LOG_RETENTION_DAYS"));
  return val >= 1 && val <= 365 ? val : DEFAULT_VISIT_LOG_RETENTION_DAYS;
}

function pruneVisitLogs(sheet, retentionDays) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 0;

  let deleted = 0;
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const values = sheet.getDataRange().getValues();
  // 위쪽(오래된 행)부터 만료된 연속 행 개수 계산 후 일괄 삭제
  let expiredPrefix = 0;
  for (let i = 1; i < values.length; i++) {
    const iso = String(values[i][2] || "");
    const t = Date.parse(iso);
    if (!isNaN(t) && t < cutoffMs) {
      expiredPrefix++;
    } else {
      break;
    }
  }
  if (expiredPrefix > 0) {
    sheet.deleteRows(2, expiredPrefix);
    deleted += expiredPrefix;
  }

  // 최대 건수 상한 유지
  const remaining = sheet.getLastRow() - 1;
  if (remaining > MAX_VISIT_LOGS_RETAINED) {
    const over = remaining - MAX_VISIT_LOGS_RETAINED;
    sheet.deleteRows(2, over);
    deleted += over;
  }
  return deleted;
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

function sheetToObjects(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0];
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j];
    }
    rows.push(obj);
  }
  return rows;
}

function pruneSheetToMax(sheet, maxRows) {
  const lastRow = sheet.getLastRow();
  const dataCount = lastRow - 1;
  if (dataCount > maxRows) {
    const deleteCount = dataCount - maxRows;
    sheet.deleteRows(2, deleteCount);
  }
}

function isAdminValid(auth) {
  return auth && auth.id === ADMIN_ID && auth.password === ADMIN_PASSWORD;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function formatKstNow() {
  return Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");
}

function maskName(name) {
  const s = String(name || "").trim();
  return s ? s.charAt(0) + "**" : "고**";
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "health";
  const ss = getOrCreateSpreadsheet();

  if (action === "getQuotes") {
    const sheet = ss.getSheetByName("bike_quotes");
    const rows = sheetToObjects(sheet).reverse().slice(0, 10);
    const publicList = rows.map(function (r) {
      return {
        id: Number(r.id),
        maskedName: maskName(r.customerName),
        birthDate: String(r.birthDate || ""),
        displacement: String(r.displacement || ""),
        usageType: String(r.usageType || ""),
        ageLimit: String(r.ageLimit || ""),
        status: String(r.status || "견적요청"),
        createdAt: String(r.createdAt || ""),
      };
    });
    return jsonOut({ ok: true, quotes: publicList });
  }

  if (action === "getPosts") {
    const boardType = String((e.parameter && e.parameter.boardType) || "").toUpperCase();
    const sheet = ss.getSheetByName("posts");
    let rows = sheetToObjects(sheet).reverse();
    if (boardType) {
      rows = rows.filter(function (r) {
        return String(r.boardType).toUpperCase() === boardType;
      });
    }
    return jsonOut({
      ok: true,
      posts: rows.map(function (r) {
        return {
          id: Number(r.id),
          boardType: String(r.boardType),
          title: String(r.title),
          content: String(r.content),
          authorName: String(r.authorName),
          views: Number(r.views || 0),
          answer: r.answer ? String(r.answer) : null,
          answeredAt: r.answeredAt ? String(r.answeredAt) : null,
          createdAt: String(r.createdAt),
        };
      }),
    });
  }

  return jsonOut({ ok: true, service: "bikeinsu-gas-backend", target: MAIL_TO });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action || "sendEmail";
    const ss = getOrCreateSpreadsheet();

    // 1. 관리자 로그인 검증
    if (action === "verifyAdmin") {
      return jsonOut({ ok: isAdminValid(body.auth) });
    }

    // 2. 오토바이 비교견적 신청 + 10건 유지 + 이메일 발송
    if (action === "createBikeQuote") {
      const q = body.quote || {};
      const sheet = ss.getSheetByName("bike_quotes");
      const id = Date.now();
      const createdAt = new Date().toISOString();

      sheet.appendRow([
        id, q.customerName || "", q.phone || "", q.birthDate || "",
        q.displacement || "", q.usageType || "", q.discountGrade || "",
        q.career || "", q.violation || "", q.ageLimit || "",
        q.driverLimit || "", q.propertyDamage || "", q.memo || "",
        "견적요청", createdAt
      ]);
      pruneSheetToMax(sheet, MAX_QUOTES_RETAINED);

      const subject = "[오토바이보험넷] 오토바이 비교견적 신청 - " + q.customerName + " (" + q.phone + ")";
      const html =
        "<h2>오토바이보험 비교견적 신청 접수</h2>" +
        "<p>접수일시: " + formatKstNow() + "</p>" +
        "<table border='1' cellpadding='8' cellspacing='0' style='border-collapse:collapse;'>" +
        "<tr><th>고객명</th><td>" + (q.customerName || "-") + "</td></tr>" +
        "<tr><th>휴대폰</th><td>" + (q.phone || "-") + "</td></tr>" +
        "<tr><th>생년월일</th><td>" + (q.birthDate || "-") + "</td></tr>" +
        "<tr><th>배기량</th><td>" + (q.displacement || "-") + "</td></tr>" +
        "<tr><th>용도구분</th><td>" + (q.usageType || "-") + "</td></tr>" +
        "<tr><th>할인할증</th><td>" + (q.discountGrade || "-") + "</td></tr>" +
        "<tr><th>가입경력</th><td>" + (q.career || "-") + "</td></tr>" +
        "<tr><th>법규위반</th><td>" + (q.violation || "-") + "</td></tr>" +
        "<tr><th>연령한정</th><td>" + (q.ageLimit || "-") + "</td></tr>" +
        "<tr><th>운전자한정</th><td>" + (q.driverLimit || "-") + "</td></tr>" +
        "<tr><th>물적사고할증</th><td>" + (q.propertyDamage || "-") + "</td></tr>" +
        "<tr><th>상담내용</th><td>" + (q.memo || "-") + "</td></tr>" +
        "</table>";

      MailApp.sendEmail({ to: MAIL_TO, subject: subject, htmlBody: html, name: "오토바이보험넷" });

      return jsonOut({
        ok: true,
        quote: {
          id: id,
          maskedName: maskName(q.customerName),
          birthDate: q.birthDate || "",
          displacement: q.displacement || "",
          usageType: q.usageType || "",
          ageLimit: q.ageLimit || "",
          status: "견적요청",
          createdAt: createdAt,
        },
      });
    }

    // 3. 자동차보험 비교견적 신청 + 10건 유지 + 이메일 발송
    if (action === "createCarQuote") {
      const q = body.quote || {};
      const sheet = ss.getSheetByName("car_quotes");
      const id = Date.now();
      const createdAt = new Date().toISOString();

      sheet.appendRow([
        id, q.customerName || "", q.phone || "", q.birthDate || "",
        q.carModel || "", q.carNumber || "", q.expiryDate || "",
        q.memo || "", "견적요청", createdAt
      ]);
      pruneSheetToMax(sheet, MAX_QUOTES_RETAINED);

      const subject = "[오토바이보험넷] 자동차보험 비교견적 신청 - " + q.customerName + " (" + q.phone + ")";
      const html =
        "<h2>자동차보험 비교견적 신청 접수</h2>" +
        "<p>접수일시: " + formatKstNow() + "</p>" +
        "<table border='1' cellpadding='8' cellspacing='0' style='border-collapse:collapse;'>" +
        "<tr><th>고객명</th><td>" + (q.customerName || "-") + "</td></tr>" +
        "<tr><th>휴대폰</th><td>" + (q.phone || "-") + "</td></tr>" +
        "<tr><th>생년월일</th><td>" + (q.birthDate || "-") + "</td></tr>" +
        "<tr><th>차종/배기량</th><td>" + (q.carModel || "-") + "</td></tr>" +
        "<tr><th>차량번호</th><td>" + (q.carNumber || "-") + "</td></tr>" +
        "<tr><th>만기일/예정일</th><td>" + (q.expiryDate || "-") + "</td></tr>" +
        "<tr><th>상담내용</th><td>" + (q.memo || "-") + "</td></tr>" +
        "</table>";

      MailApp.sendEmail({ to: MAIL_TO, subject: subject, htmlBody: html, name: "오토바이보험넷" });
      return jsonOut({ ok: true, id: id });
    }

    // 4. 관리자 견적 전체 목록 조회
    if (action === "adminGetQuotes") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const bikeSheet = ss.getSheetByName("bike_quotes");
      const carSheet = ss.getSheetByName("car_quotes");
      return jsonOut({
        ok: true,
        bikeQuotes: sheetToObjects(bikeSheet).reverse().slice(0, MAX_QUOTES_RETAINED),
        carQuotes: sheetToObjects(carSheet).reverse().slice(0, MAX_QUOTES_RETAINED),
      });
    }

    // 5. 관리자 견적 상태 변경 / 삭제
    if (action === "updateQuoteStatus" || action === "deleteQuote") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const sheetName = body.quoteType === "car" ? "car_quotes" : "bike_quotes";
      const sheet = ss.getSheetByName(sheetName);
      const values = sheet.getDataRange().getValues();
      const statusCol = values[0].indexOf("status") + 1;

      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(body.id)) {
          if (action === "deleteQuote") {
            sheet.deleteRow(i + 1);
          } else if (statusCol > 0) {
            sheet.getRange(i + 1, statusCol).setValue(body.status);
          }
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: "Not found" });
    }

    // 6. 게시글 작성 (QNA: 누구나 / NOTICE, INFO: 관리자만)
    if (action === "createPost") {
      const p = body.post || {};
      const boardType = String(p.boardType || "QNA").toUpperCase();
      if ((boardType === "NOTICE" || boardType === "INFO") && !isAdminValid(body.auth)) {
        return jsonOut({ ok: false, error: "관리자만 작성할 수 있습니다." });
      }
      const sheet = ss.getSheetByName("posts");
      const id = Date.now();
      const createdAt = new Date().toISOString();
      sheet.appendRow([
        id, boardType, p.title || "", p.content || "", p.authorName || "고객",
        0, "", "", createdAt
      ]);
      triggerGithubSeoRebuild("createPost:" + boardType);
      return jsonOut({
        ok: true,
        post: {
          id: id, boardType: boardType, title: p.title, content: p.content,
          authorName: p.authorName || "고객", views: 0, answer: null,
          answeredAt: null, createdAt: createdAt
        }
      });
    }

    // 7. 관리자 Q&A 답변 등록/수정
    if (action === "answerPost") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const sheet = ss.getSheetByName("posts");
      const values = sheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(body.id)) {
          sheet.getRange(i + 1, 7).setValue(body.answer || "");
          sheet.getRange(i + 1, 8).setValue(body.answer ? new Date().toISOString() : "");
          triggerGithubSeoRebuild("answerPost:" + body.id);
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: "Not found" });
    }

    // 8. 관리자 게시글 삭제
    if (action === "deletePost") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const sheet = ss.getSheetByName("posts");
      const values = sheet.getDataRange().getValues();
      for (let i = 1; i < values.length; i++) {
        if (String(values[i][0]) === String(body.id)) {
          sheet.deleteRow(i + 1);
          triggerGithubSeoRebuild("deletePost:" + body.id);
          return jsonOut({ ok: true });
        }
      }
      return jsonOut({ ok: false, error: "Not found" });
    }

    // 8-2. 방문자 로그 기록 (개인정보 비수집, 비식별 IP/봇 구분/보관기간 자동 정리)
    if (action === "logVisit") {
      const v = body.visit || {};
      const sheet = ss.getSheetByName("visit_logs");
      const id = Date.now();
      const nowIso = new Date().toISOString();
      sheet.appendRow([
        id,
        formatKstNow(),
        nowIso,
        String(v.path || "/").slice(0, 300),
        String(v.pageTitle || "").slice(0, 200),
        String(v.referrer || "").slice(0, 400),
        String(v.referrerHost || "직접 유입").slice(0, 120),
        String(v.userAgent || "").slice(0, 400),
        String(v.deviceType || "Desktop").slice(0, 30),
        String(v.ipMasked || "unknown").slice(0, 64),
        String(v.ipMode || "mask").slice(0, 16),
        v.isBot ? "Y" : "N",
        String(v.botName || "").slice(0, 80),
      ]);
      // 10건마다 한 번씩 만료 로그 자동 정리 (성능 최적화)
      if (sheet.getLastRow() % 10 === 0 || sheet.getLastRow() > MAX_VISIT_LOGS_RETAINED + 50) {
        pruneVisitLogs(sheet, getVisitRetentionDays());
      }
      return jsonOut({ ok: true });
    }

    // 8-3. 관리자 방문자 로그 조회
    if (action === "adminGetVisitLogs") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const sheet = ss.getSheetByName("visit_logs");
      const retentionDays = getVisitRetentionDays();
      const limit = Math.min(Number(body.limit) || 500, 1000);
      const rows = sheetToObjects(sheet).reverse().slice(0, limit);
      return jsonOut({
        ok: true,
        retentionDays: retentionDays,
        totalStored: Math.max(0, sheet.getLastRow() - 1),
        logs: rows,
      });
    }

    // 8-4. 관리자 방문자 로그 보관 기간 변경 및 만료 로그 즉시 정리
    if (action === "adminUpdateVisitRetention") {
      if (!isAdminValid(body.auth)) return jsonOut({ ok: false, error: "Unauthorized" });
      const days = Math.max(1, Math.min(365, Number(body.retentionDays) || DEFAULT_VISIT_LOG_RETENTION_DAYS));
      PropertiesService.getScriptProperties().setProperty("VISIT_LOG_RETENTION_DAYS", String(days));
      const sheet = ss.getSheetByName("visit_logs");
      const pruned = pruneVisitLogs(sheet, days);
      return jsonOut({
        ok: true,
        retentionDays: days,
        pruned: pruned,
        totalStored: Math.max(0, sheet.getLastRow() - 1),
      });
    }

    // 9. 단순 메일 발송 하위호환
    if (body.subject && body.html) {
      MailApp.sendEmail({
        to: body.to || MAIL_TO,
        subject: body.subject,
        body: body.text || "",
        htmlBody: body.html,
        name: "오토바이보험넷",
      });
      return jsonOut({ ok: true, to: body.to || MAIL_TO });
    }

    return jsonOut({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
