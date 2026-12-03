/**
 * 기존 bikeinsu.net MySQL 데이터베이스 → 신규 오토바이보험넷 DB 마이그레이션 템플릿
 *
 * 사용 방법:
 * 1. 기존 MySQL에서 게시판/견적 데이터를 JSON 또는 CSV로 내보냅니다.
 * 2. 또는 mysql2 패키지를 설치(npm install mysql2)하여 직접 조회할 수 있습니다.
 * 3. 아래 매핑 로직을 기존 테이블 컬럼명(예: g4_write_notice, g4_write_qna 등)에 맞게 수정한 뒤
 *    `node scripts/import-mysql.mjs` 로 실행하세요.
 */

import { PrismaClient } from "@prisma/client";
import fs from "node:fs";

const prisma = new PrismaClient();

async function importFromJson(filePath, boardType) {
  if (!fs.existsSync(filePath)) {
    console.log(`[SKIP] 파일이 없습니다: ${filePath}`);
    return;
  }

  const rows = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  let count = 0;

  for (const row of rows) {
    // 기존 그누보드/PHP MySQL 컬럼 예시: wr_id, wr_subject, wr_content, wr_name, wr_hit, wr_datetime
    await prisma.post.create({
      data: {
        boardType,
        legacyId: row.wr_id ? Number(row.wr_id) : null,
        title: row.wr_subject || row.title || "제목 없음",
        content: row.wr_content || row.content || "",
        authorName: row.wr_name || row.authorName || "관리자",
        views: Number(row.wr_hit || row.views || 0),
        answer: row.answer || null,
        createdAt: row.wr_datetime ? new Date(row.wr_datetime) : new Date(),
      },
    });
    count++;
  }

  console.log(`[DONE] ${boardType}: ${count}건 이전 완료`);
}

async function main() {
  console.log("기존 MySQL 데이터 마이그레이션 시작...");
  await importFromJson("./migration-data/notice.json", "NOTICE");
  await importFromJson("./migration-data/qna.json", "QNA");
  await importFromJson("./migration-data/info.json", "INFO");
  console.log("마이그레이션 작업이 종료되었습니다.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

