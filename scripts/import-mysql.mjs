/**
 * HeidiSQL JSON(그누보드 g4_write_*) -> src/data/posts.json 변환 스크립트
 *
 * 사용법:
 *   node scripts/import-mysql.mjs <json파일경로> <NOTICE|QNA|INFO> [--keep-html]
 * 예시:
 *   node scripts/import-mysql.mjs "C:\Users\JANG\Desktop\bikeinsu사이트 리뉴얼\db\notice.json" NOTICE --keep-html
 */

import fs from "node:fs";
import path from "node:path";

const inputPath = process.argv[2];
const boardType = (process.argv[3] || "INFO").toUpperCase();
const keepHtml = process.argv.includes("--keep-html") || boardType === "NOTICE";

if (!inputPath || !fs.existsSync(inputPath)) {
  console.error("입력 JSON 파일을 찾을 수 없습니다:", inputPath);
  process.exit(1);
}

function cleanHtmlToText(raw) {
  let s = String(raw || "");
  // 줄바꿈 관련 HTML 태그를 개행으로 변환
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n");
  s = s.replace(/<style[\s\S]*?<\/style>/gi, "");
  s = s.replace(/<script[\s\S]*?<\/script>/gi, "");
  // 나머지 HTML 태그 제거
  s = s.replace(/<[^>]+>/g, "");
  // HTML 엔티티 디코딩
  s = s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
  // 개행 및 공백 정리
  s = s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  s = s.replace(/\n{3,}/g, "\n\n").trim();
  return s;
}

function sanitizeKeepHtml(raw) {
  let s = String(raw || "");
  s = s
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/javascript:/gi, "");
  return s.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
}

function toIsoDate(dt) {
  if (!dt) return new Date().toISOString();
  const str = String(dt).trim().replace(" ", "T");
  const d = new Date(str.includes("Z") || str.includes("+") ? str : `${str}+09:00`);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

const rawParsed = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const rows = Array.isArray(rawParsed)
  ? rawParsed
  : Array.isArray(rawParsed.rows)
    ? rawParsed.rows
    : [];

const outputFile = path.resolve("src/data/posts.json");
const existing = fs.existsSync(outputFile)
  ? JSON.parse(fs.readFileSync(outputFile, "utf8"))
  : [];

const existingMap = new Map(existing.map((p) => [`${p.boardType}:${p.id}`, p]));

// QNA 댓글(wr_is_comment=1) 및 계층 답글(wr_reply != '')을 부모글 답변으로 매핑
const commentsByParent = new Map();
const repliesByNum = new Map();

for (const row of rows) {
  if (Number(row.wr_is_comment) === 1) {
    const pid = Number(row.wr_parent);
    const list = commentsByParent.get(pid) || [];
    const txt = cleanHtmlToText(row.wr_content);
    if (txt) list.push(txt);
    commentsByParent.set(pid, list);
  } else if (String(row.wr_reply || "").trim() !== "") {
    const num = String(row.wr_num);
    const list = repliesByNum.get(num) || [];
    const txt = cleanHtmlToText(row.wr_content);
    if (txt) list.push(txt);
    repliesByNum.set(num, list);
  }
}

let added = 0;
let updated = 0;

for (const row of rows) {
  if (Number(row.wr_is_comment) === 1) continue; // 댓글 행 제외
  if (boardType === "QNA" && String(row.wr_reply || "").trim() !== "") continue; // 답글은 부모 질문에 병합

  const wrId = Number(row.wr_id);
  const title = cleanHtmlToText(row.wr_subject);
  const content = keepHtml
    ? sanitizeKeepHtml(row.wr_content)
    : cleanHtmlToText(row.wr_content);
  if (!title || !content) continue;

  const answerParts = [];
  if (boardType === "QNA") {
    const rep = repliesByNum.get(String(row.wr_num));
    if (rep && rep.length > 0) answerParts.push(...rep);
    const com = commentsByParent.get(wrId);
    if (com && com.length > 0) answerParts.push(...com);
  }
  const answer = answerParts.length > 0 ? answerParts.join("\n\n---\n\n") : null;

  const record = {
    id: wrId > 10 ? wrId : 10000 + wrId,
    boardType,
    title: title.slice(0, 200),
    content,
    authorName: String(row.wr_name || "관리자").trim() || "관리자",
    views: Number(row.wr_hit || 0),
    answer,
    answeredAt: answer ? toIsoDate(row.wr_last || row.wr_datetime) : null,
    createdAt: toIsoDate(row.wr_datetime),
  };

  const key = `${boardType}:${record.id}`;
  if (existingMap.has(key)) {
    updated++;
  } else {
    added++;
  }
  existingMap.set(key, record);
}

const merged = Array.from(existingMap.values()).sort((a, b) =>
  a.createdAt < b.createdAt ? 1 : -1
);

fs.writeFileSync(outputFile, JSON.stringify(merged, null, 2), "utf8");
console.log(
  `[완료] ${boardType}: 신규 ${added}건 추가, ${updated}건 갱신 (posts.json 전체 ${merged.length}건)`
);
