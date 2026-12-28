/**
 * 빌드 직전 Google Sheets(Apps Script)의 실시간 게시글·답변·삭제 내역을
 * src/data/posts.json에 병합하여 신규 글도 정적 HTML + sitemap.xml에 자동 포함시키는 스크립트.
 */

import fs from "node:fs";
import path from "node:path";

const GAS_URL = (process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "").trim();
const POSTS_PATH = path.resolve("src/data/posts.json");

async function fetchJson(url) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function main() {
  if (!GAS_URL) {
    console.log("[sync-gas-posts] NEXT_PUBLIC_GOOGLE_SCRIPT_URL 미설정 — 동기화 건너뜀");
    return;
  }

  const existing = fs.existsSync(POSTS_PATH)
    ? JSON.parse(fs.readFileSync(POSTS_PATH, "utf8"))
    : [];

  try {
    const [noticeRes, qnaRes, infoRes, deletedRes] = await Promise.all([
      fetchJson(`${GAS_URL}?action=getPosts&boardType=NOTICE`),
      fetchJson(`${GAS_URL}?action=getPosts&boardType=QNA`),
      fetchJson(`${GAS_URL}?action=getPosts&boardType=INFO`),
      fetchJson(`${GAS_URL}?action=getPosts&boardType=DELETED`),
    ]);

    const deletedKeys = new Set();
    if (deletedRes?.ok && Array.isArray(deletedRes.posts)) {
      for (const d of deletedRes.posts) {
        if (d.title) deletedKeys.add(String(d.title).trim());
      }
    }

    const isDeleted = (boardType, id) =>
      deletedKeys.has(`${boardType}:${id}`) || deletedKeys.has(`ALL:${id}`);

    const mergedMap = new Map();
    for (const p of existing) {
      if (!isDeleted(p.boardType, p.id)) {
        mergedMap.set(`${p.boardType}:${p.id}`, p);
      }
    }

    let liveAdded = 0;
    const liveGroups = [
      ["NOTICE", noticeRes],
      ["QNA", qnaRes],
      ["INFO", infoRes],
    ];

    for (const [boardType, res] of liveGroups) {
      if (!res?.ok || !Array.isArray(res.posts)) continue;
      for (const p of res.posts) {
        const id = Number(p.id);
        if (!id || !p.title || isDeleted(boardType, id)) continue;
        const key = `${boardType}:${id}`;
        if (!mergedMap.has(key)) liveAdded++;
        mergedMap.set(key, {
          id,
          boardType,
          title: String(p.title),
          content: String(p.content || ""),
          authorName: String(p.authorName || "관리자"),
          views: Number(p.views || 0),
          answer: p.answer ? String(p.answer) : null,
          answeredAt: p.answeredAt ? String(p.answeredAt) : null,
          createdAt: String(p.createdAt || new Date().toISOString()),
        });
      }
    }

    const merged = Array.from(mergedMap.values()).sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1
    );

    fs.writeFileSync(POSTS_PATH, JSON.stringify(merged, null, 2), "utf8");
    console.log(
      `[sync-gas-posts] 완료: 실시간 신규 ${liveAdded}건 반영, 삭제 마커 ${deletedKeys.size}건 제외 (총 ${merged.length}건)`
    );
  } catch (err) {
    console.warn("[sync-gas-posts] 동기화 실패 — 기존 posts.json 유지:", err.message);
  }
}

main();
