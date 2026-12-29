import staticPosts from "@/data/posts.json";
import staticQuotes from "@/data/quotes.json";
import {
  extractBirthYearLabel,
  extractCcShortLabel,
  maskCustomerName,
  resolveQuoteStatus,
} from "@/lib/constants";

export interface PostRecord {
  id: number;
  boardType: "NOTICE" | "QNA" | "INFO";
  title: string;
  content: string;
  authorName: string;
  views: number;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
}

export interface PublicQuoteRecord {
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

export interface AdminAuth {
  id: string;
  password: string;
}

export const ADMIN_STORAGE_KEY = "bikeinsu_admin_auth";

export function getGasUrl(): string {
  return (process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "").trim();
}

export function getStaticPosts(boardType?: "NOTICE" | "QNA" | "INFO"): PostRecord[] {
  const all = staticPosts as PostRecord[];
  const filtered = boardType ? all.filter((p) => p.boardType === boardType) : all;
  return [...filtered].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function getStaticPostById(
  id: number,
  boardType?: "NOTICE" | "QNA" | "INFO"
): PostRecord | undefined {
  return (staticPosts as PostRecord[]).find(
    (p) => p.id === id && (!boardType || p.boardType === boardType)
  );
}

export function getStaticQuotes(): PublicQuoteRecord[] {
  return (staticQuotes as PublicQuoteRecord[]).map((q) => ({
    ...q,
    status: resolveQuoteStatus(q.status, q.createdAt),
  }));
}

export function getStoredAdminAuth(): AdminAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(ADMIN_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminAuth) : null;
  } catch {
    return null;
  }
}

export function setStoredAdminAuth(auth: AdminAuth | null) {
  if (typeof window === "undefined") return;
  if (auth) {
    sessionStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(auth));
  } else {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
  }
}

async function gasPost<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T> {
  const url = getGasUrl();
  if (!url) {
    throw new Error("Google Apps Script URL이 설정되지 않았습니다.");
  }
  // CORS preflight 방지를 위해 text/plain 사용 (Google Apps Script 웹 앱 표준 방식)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
  });
  const text = await res.text();
  return JSON.parse(text) as T;
}

export async function fetchPublicQuotes(): Promise<PublicQuoteRecord[]> {
  const url = getGasUrl();
  const fallback = getStaticQuotes();
  if (!url) return fallback;

  try {
    const res = await fetch(`${url}?action=getQuotes`, { redirect: "follow" });
    const data = (await res.json()) as {
      ok?: boolean;
      quotes?: Array<{
        id: number;
        maskedName: string;
        birthDate: string;
        displacement: string;
        usageType: string;
        ageLimit: string;
        status: string;
        createdAt: string;
      }>;
    };
    if (!data.ok || !Array.isArray(data.quotes) || data.quotes.length === 0) {
      return fallback;
    }
    const live: PublicQuoteRecord[] = data.quotes.map((q) => {
      const birthYear = extractBirthYearLabel(q.birthDate);
      const cc = extractCcShortLabel(q.displacement);
      return {
        id: q.id,
        maskedName: q.maskedName,
        birthYear,
        ageLimit: q.ageLimit,
        displacementShort: cc,
        usageType: q.usageType,
        summary: `${q.maskedName} ${birthYear} ${q.ageLimit} ${cc} ${q.usageType === "가정용" ? "책임보험" : q.usageType}`,
        status: resolveQuoteStatus(q.status, q.createdAt),
        createdAt: q.createdAt,
      };
    });
    // 실시간 건수가 6건 미만이면 하단에 샘플 내역 보충
    const merged = [...live];
    for (const s of fallback) {
      if (merged.length >= 6) break;
      if (!merged.some((m) => m.id === s.id)) merged.push(s);
    }
    return merged.slice(0, 10);
  } catch {
    return fallback;
  }
}

export async function submitBikeQuote(input: {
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
  memo: string;
}): Promise<PublicQuoteRecord> {
  const birthYear = extractBirthYearLabel(input.birthDate);
  const cc = extractCcShortLabel(input.displacement);
  const masked = maskCustomerName(input.customerName);
  const fallbackRecord: PublicQuoteRecord = {
    id: Date.now(),
    maskedName: masked,
    birthYear,
    ageLimit: input.ageLimit,
    displacementShort: cc,
    usageType: input.usageType,
    summary: `${masked} ${birthYear} ${input.ageLimit} ${cc} ${input.usageType === "가정용" ? "책임보험" : input.usageType}`,
    status: "견적요청",
    createdAt: new Date().toISOString(),
  };

  if (!getGasUrl()) return fallbackRecord;

  const data = await gasPost<{ ok?: boolean; quote?: { id: number; createdAt: string }; error?: string }>({
    action: "createBikeQuote",
    quote: input,
  });
  if (!data.ok) {
    throw new Error(data.error || "견적 신청 처리 중 오류가 발생했습니다.");
  }
  return {
    ...fallbackRecord,
    id: data.quote?.id || fallbackRecord.id,
    createdAt: data.quote?.createdAt || fallbackRecord.createdAt,
  };
}

export async function submitCarQuote(input: {
  customerName: string;
  phone: string;
  birthDate: string;
  carModel: string;
  carNumber: string;
  expiryDate: string;
  memo: string;
}): Promise<void> {
  if (!getGasUrl()) return;
  const data = await gasPost<{ ok?: boolean; error?: string }>({
    action: "createCarQuote",
    quote: input,
  });
  if (!data.ok) {
    throw new Error(data.error || "자동차보험 견적 신청 중 오류가 발생했습니다.");
  }
}

export async function fetchBoardPosts(boardType: "NOTICE" | "QNA" | "INFO"): Promise<PostRecord[]> {
  const staticList = getStaticPosts(boardType);
  const url = getGasUrl();
  if (!url) return staticList;

  try {
    const [postsRes, deletedRes] = await Promise.all([
      fetch(`${url}?action=getPosts&boardType=${boardType}`, { redirect: "follow" }),
      fetch(`${url}?action=getPosts&boardType=DELETED`, { redirect: "follow" }).catch(() => null),
    ]);

    const data = (await postsRes.json()) as { ok?: boolean; posts?: PostRecord[] };
    const deletedKeys = new Set<string>();
    if (deletedRes) {
      try {
        const delData = (await deletedRes.json()) as { ok?: boolean; posts?: PostRecord[] };
        if (delData.ok && Array.isArray(delData.posts)) {
          for (const d of delData.posts) {
            if (d.title) deletedKeys.add(String(d.title).trim());
          }
        }
      } catch {
        // ignore deleted marker parse error
      }
    }

    const isDeleted = (id: number) =>
      deletedKeys.has(`${boardType}:${id}`) || deletedKeys.has(`ALL:${id}`);

    // 실시간 시트 글 + 정적 SEO 글 병합 (삭제된 정적 글 제외, ID 중복 제거, 최신순 정렬)
    const map = new Map<number, PostRecord>();
    for (const p of staticList) {
      if (!isDeleted(p.id)) map.set(p.id, p);
    }
    if (data.ok && Array.isArray(data.posts)) {
      for (const p of data.posts) {
        if (!isDeleted(p.id)) map.set(p.id, p);
      }
    }
    return Array.from(map.values()).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  } catch {
    return staticList;
  }
}

function escapeHtmlForEmail(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function createBoardPost(
  post: {
    boardType: "NOTICE" | "QNA" | "INFO";
    title: string;
    content: string;
    authorName: string;
  },
  auth?: AdminAuth | null
): Promise<PostRecord> {
  const data = await gasPost<{ ok?: boolean; post?: PostRecord; error?: string }>({
    action: "createPost",
    post,
    auth: auth || undefined,
  });
  if (!data.ok || !data.post) {
    throw new Error(data.error || "게시글 등록 중 오류가 발생했습니다.");
  }

  // 질문과답변(Q&A) 신규 글 등록 시 관리자 메일(5990524@naver.com) 자동 알림 발송
  if (post.boardType === "QNA") {
    try {
      const nowKst = new Intl.DateTimeFormat("ko-KR", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());

      const safeAuthor = escapeHtmlForEmail(post.authorName || "고객");
      const safeTitle = escapeHtmlForEmail(post.title);
      const safeContent = escapeHtmlForEmail(post.content).replace(/\r?\n/g, "<br/>");

      await gasPost({
        action: "sendEmail",
        subject: `[오토바이보험넷] 질문과답변(Q&A) 신규 질문 - ${post.title}`,
        text: `작성자: ${post.authorName}\n제목: ${post.title}\n내용:\n${post.content}\n\n관리자 페이지: https://bikeinsu.net/admin`,
        html:
          `<h2>질문과답변(Q&amp;A) 신규 질문이 등록되었습니다</h2>` +
          `<p>등록일시: ${nowKst}</p>` +
          `<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;max-width:640px;width:100%;">` +
          `<tr><th style="width:100px;background:#f4f6fa;text-align:left;">작성자</th><td>${safeAuthor}</td></tr>` +
          `<tr><th style="background:#f4f6fa;text-align:left;">제목</th><td><strong>${safeTitle}</strong></td></tr>` +
          `<tr><th style="background:#f4f6fa;text-align:left;vertical-align:top;">질문 내용</th><td style="line-height:1.6;">${safeContent}</td></tr>` +
          `</table>` +
          `<p style="margin-top:16px;"><a href="https://bikeinsu.net/admin" style="display:inline-block;padding:10px 16px;background:#001C54;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">관리자 페이지에서 답변하기</a></p>`,
      });
    } catch {
      // 메일 발송 실패가 게시글 등록 자체를 막지 않도록 무시
    }
  }

  return data.post;
}

export async function answerBoardPost(id: number, answer: string, auth: AdminAuth): Promise<void> {
  const data = await gasPost<{ ok?: boolean; error?: string }>({
    action: "answerPost",
    id,
    answer,
    auth,
  });
  if (!data.ok) {
    throw new Error(data.error || "답변 저장 중 오류가 발생했습니다.");
  }
}

export async function deleteBoardPost(
  id: number,
  auth: AdminAuth,
  boardType?: "NOTICE" | "QNA" | "INFO"
): Promise<void> {
  const data = await gasPost<{ ok?: boolean; error?: string }>({
    action: "deletePost",
    id,
    auth,
  });
  if (data.ok) return;

  // Google Sheets에 없는 정적(기존 이관) 게시글인 경우: 관리자 검증 후 DELETED 마커 저장
  if (data.error === "Not found") {
    const valid = await verifyAdminLogin(auth);
    if (!valid) {
      throw new Error("관리자 인증이 필요합니다.");
    }
    const marker = await gasPost<{ ok?: boolean; error?: string }>({
      action: "createPost",
      post: {
        boardType: "DELETED",
        title: `${boardType || "ALL"}:${id}`,
        content: String(id),
        authorName: "ADMIN_DELETE",
      },
      auth,
    });
    if (!marker.ok) {
      throw new Error(marker.error || "삭제 처리 중 오류가 발생했습니다.");
    }
    return;
  }

  throw new Error(data.error || "삭제 중 오류가 발생했습니다.");
}

export async function updateBoardPost(
  originalPost: PostRecord,
  updated: {
    boardType: "NOTICE" | "QNA" | "INFO";
    title: string;
    content: string;
  },
  auth: AdminAuth
): Promise<PostRecord> {
  // 기존 글(실시간 시트 글 또는 정적 이관 글) 제거/숨김 후 수정본을 최신 글로 등록
  await deleteBoardPost(originalPost.id, auth, originalPost.boardType);
  const created = await createBoardPost(
    {
      boardType: updated.boardType,
      title: updated.title,
      content: updated.content,
      authorName: originalPost.authorName || "관리자",
    },
    auth
  );
  // Q&A 기존 답변이 있었다면 수정본에도 자동 보존
  if (updated.boardType === "QNA" && originalPost.answer) {
    try {
      await answerBoardPost(created.id, originalPost.answer, auth);
      created.answer = originalPost.answer;
      created.answeredAt = originalPost.answeredAt;
    } catch {
      // ignore answer copy failure
    }
  }
  return created;
}

export async function verifyAdminLogin(auth: AdminAuth): Promise<boolean> {
  if (!getGasUrl()) {
    return auth.id === "admin" && auth.password === "bikeinsu2026!";
  }
  const data = await gasPost<{ ok?: boolean }>({
    action: "verifyAdmin",
    auth,
  });
  return Boolean(data.ok);
}

export async function adminFetchAllQuotes(auth: AdminAuth) {
  const data = await gasPost<{
    ok?: boolean;
    bikeQuotes?: Array<Record<string, string | number>>;
    carQuotes?: Array<Record<string, string | number>>;
    error?: string;
  }>({
    action: "adminGetQuotes",
    auth,
  });
  if (!data.ok) throw new Error(data.error || "인증 실패");
  return {
    bikeQuotes: (data.bikeQuotes || []).map((q) => ({
      ...q,
      status: resolveQuoteStatus(String(q.status || "견적요청"), String(q.createdAt || "")),
    })),
    carQuotes: (data.carQuotes || []).map((q) => ({
      ...q,
      status: resolveQuoteStatus(String(q.status || "견적요청"), String(q.createdAt || "")),
    })),
  };
}

export async function adminUpdateQuoteStatus(
  quoteType: "bike" | "car",
  id: number | string,
  status: string,
  auth: AdminAuth
) {
  await gasPost({
    action: "updateQuoteStatus",
    quoteType,
    id,
    status,
    auth,
  });
}

export async function adminDeleteQuote(
  quoteType: "bike" | "car",
  id: number | string,
  auth: AdminAuth
) {
  await gasPost({
    action: "deleteQuote",
    quoteType,
    id,
    auth,
  });
}

export interface VisitLogRecord {
  id: number | string;
  visitedAt: string;
  createdAtIso: string;
  path: string;
  pageTitle: string;
  referrer: string;
  referrerHost: string;
  userAgent: string;
  deviceType: string;
  ipMasked: string;
  ipMode: string;
  isBot: string; // "Y" | "N"
  botName: string;
}

export async function recordVisitLog(visit: {
  path: string;
  pageTitle: string;
  referrer: string;
  referrerHost: string;
  userAgent: string;
  deviceType: string;
  ipMasked: string;
  ipMode: "mask" | "hash";
  isBot: boolean;
  botName: string;
}): Promise<void> {
  const url = getGasUrl();
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "logVisit", visit }),
      redirect: "follow",
      keepalive: true,
    });
  } catch {
    // 방문 로그 전송 실패는 사이트 이용에 영향 주지 않음
  }
}

export async function adminFetchVisitLogs(auth: AdminAuth, limit = 500): Promise<{
  retentionDays: number;
  totalStored: number;
  logs: VisitLogRecord[];
}> {
  const data = await gasPost<{
    ok?: boolean;
    retentionDays?: number;
    totalStored?: number;
    logs?: VisitLogRecord[];
    error?: string;
  }>({
    action: "adminGetVisitLogs",
    limit,
    auth,
  });
  if (!data.ok) throw new Error(data.error || "방문자 로그 조회 실패");
  return {
    retentionDays: Number(data.retentionDays || 30),
    totalStored: Number(data.totalStored || 0),
    logs: Array.isArray(data.logs) ? data.logs : [],
  };
}

export async function adminUpdateVisitRetention(
  retentionDays: number,
  auth: AdminAuth
): Promise<{ retentionDays: number; pruned: number; totalStored: number }> {
  const data = await gasPost<{
    ok?: boolean;
    retentionDays?: number;
    pruned?: number;
    totalStored?: number;
    error?: string;
  }>({
    action: "adminUpdateVisitRetention",
    retentionDays,
    auth,
  });
  if (!data.ok) throw new Error(data.error || "보관 기간 설정 실패");
  return {
    retentionDays: Number(data.retentionDays || retentionDays),
    pruned: Number(data.pruned || 0),
    totalStored: Number(data.totalStored || 0),
  };
}

