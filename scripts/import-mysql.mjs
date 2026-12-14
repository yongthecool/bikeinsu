/**
 * 기존 bikeinsu.net MySQL 게시판 데이터 -> GitHub Pages 정적 SEO JSON 변환 스크립트
 *
 * 사용법:
 * 1. 기존 MySQL에서 notice.json, qna.json, info.json 으로 내보내 migration-data/ 폴더에 넣습니다.
 * 2. `node scripts/import-mysql.mjs` 를 실행하면 src/data/posts.json 에 병합됩니다.
 * 3. git push 하면 GitHub Pages가 모든 게시글을 네이버·구글 노출용 정적 HTML + sitemap.xml로 자동 빌드합니다.
 */

import fs from "node:fs";
import path from "node:path";

const outputFile = path.resolve("src/data/posts.json");
const existing = fs.existsSync(outputFile)
  ? JSON.parse(fs.readFileSync(outputFile, "utf-8"))
  : [];

let nextId = existing.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;

function importFile(filePath, boardType) {
  if (!fs.existsSync(filePath)) {
    console.log(`[SKIP] 파일 없음: ${filePath}`);
    return;
  }
  const rows = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  let count = 0;
  for (const row of rows) {
    existing.push({
      id: nextId++,
      boardType,
      title: row.wr_subject || row.title || "제목 없음",
      content: row.wr_content || row.content || "",
      authorName: row.wr_name || row.authorName || "관리자",
      views: Number(row.wr_hit || row.views || 0),
      answer: row.answer || null,
      answeredAt: row.answeredAt || null,
      createdAt: row.wr_datetime
        ? new Date(row.wr_datetime).toISOString()
        : new Date().toISOString(),
    });
    count++;
  }
  console.log(`[DONE] ${boardType}: ${count}건 추가`);
}

importFile("./migration-data/notice.json", "NOTICE");
importFile("./migration-data/qna.json", "QNA");
importFile("./migration-data/info.json", "INFO");

fs.writeFileSync(outputFile, JSON.stringify(existing, null, 2), "utf-8");
console.log(`저장 완료: ${outputFile} (총 ${existing.length}건)`);
