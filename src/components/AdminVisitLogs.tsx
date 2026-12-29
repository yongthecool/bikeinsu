"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  AdminAuth,
  VisitLogRecord,
  adminFetchVisitLogs,
  adminUpdateVisitRetention,
} from "@/lib/gas-client";
import {
  Activity,
  ArrowUpDown,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

interface AdminVisitLogsProps {
  auth: AdminAuth;
}

interface GroupedVisitorSession {
  key: string;
  kstDate: string;
  firstTs: number;
  lastTs: number;
  firstKstTime: string;
  lastKstTime: string;
  isBot: boolean;
  botName: string;
  deviceType: string;
  ipMasked: string;
  userAgent: string;
  referrerHost: string;
  referrer: string;
  pages: Array<{ path: string; title: string; time: string }>;
  pageCount: number;
  quoteTypes: string[]; // 예: ["오토바이"], ["자동차"]
  hasQuote: boolean;
}

const RETENTION_OPTIONS = [
  { value: 7, label: "7일" },
  { value: 14, label: "14일" },
  { value: 30, label: "30일 (권장)" },
  { value: 60, label: "60일" },
  { value: 90, label: "90일" },
  { value: 180, label: "180일" },
];

const kstFullFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const kstDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function parseRowTimestamp(row: VisitLogRecord): number {
  const iso = String(row.createdAtIso || "").trim();
  const t1 = Date.parse(iso);
  if (!Number.isNaN(t1)) return t1;
  const vis = String(row.visitedAt || "").trim();
  const t2 = Date.parse(vis);
  if (!Number.isNaN(t2)) return t2;
  const idNum = Number(row.id);
  return Number.isFinite(idNum) && idNum > 1000000000000 ? idNum : Date.now();
}

function formatKstDateTime(ts: number): string {
  return kstFullFormatter.format(new Date(ts));
}

function formatKstDate(ts: number): string {
  return kstDateFormatter.format(new Date(ts));
}

function isEventPath(path: string): boolean {
  return String(path || "").startsWith("__EVENT__:");
}

function parseReferrerDisplay(raw: string): {
  url: string;
  decodedLabel: string;
  campaignTag: string;
} {
  const s = String(raw || "").trim();
  if (!s) return { url: "", decodedLabel: "", campaignTag: "" };
  if (s.startsWith("TAG:")) {
    return { url: "", decodedLabel: "", campaignTag: s.slice(4).trim() };
  }
  const [urlPart, ...rest] = s.split(" | ");
  const campaignTag = rest.join(" | ").trim();
  const isHttp = /^https?:\/\//i.test(urlPart);
  let decodedLabel = urlPart;
  if (isHttp) {
    try {
      const u = new URL(urlPart);
      const fullPath = decodeURIComponent(u.pathname + u.search);
      decodedLabel = `${u.hostname}${fullPath === "/" ? "" : fullPath}`;
    } catch {
      decodedLabel = urlPart;
    }
  }
  return {
    url: isHttp ? urlPart : "",
    decodedLabel: isHttp ? decodedLabel : "",
    campaignTag,
  };
}

export default function AdminVisitLogs({ auth }: AdminVisitLogsProps) {
  const [logs, setLogs] = useState<VisitLogRecord[]>([]);
  const [retentionDays, setRetentionDays] = useState<number>(30);
  const [totalStored, setTotalStored] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [savingRetention, setSavingRetention] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [filterType, setFilterType] = useState<"all" | "human" | "quote" | "bot">("all");
  const [sortBy, setSortBy] = useState<"latest" | "quote_first" | "pages_desc">("latest");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await adminFetchVisitLogs(auth, 800);
      setLogs(data.logs);
      setRetentionDays(data.retentionDays);
      setTotalStored(data.totalStored);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} (Google Apps Script에 방문자 로그 코드를 반영·재배포했는지 확인해 주세요)`
          : "방문자 로그 조회 중 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleSaveRetention = async () => {
    setSavingRetention(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await adminUpdateVisitRetention(retentionDays, auth);
      setRetentionDays(res.retentionDays);
      setTotalStored(res.totalStored);
      setStatusMsg(
        `보관 기간이 ${res.retentionDays}일로 저장되었습니다. (만료 로그 ${res.pruned}건 정리 완료)`
      );
      await loadLogs();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "보관 기간 저장 실패");
    } finally {
      setSavingRetention(false);
    }
  };

  // 동일 방문자(같은 KST 날짜 + 같은 비식별 IP + 같은 User-Agent + 봇 여부)를 1개 행으로 통합
  const sessions = useMemo<GroupedVisitorSession[]>(() => {
    const ordered = [...logs]
      .map((row) => ({ row, ts: parseRowTimestamp(row) }))
      .sort((a, b) => a.ts - b.ts); // 오래된 순으로 순회해 방문 경로 순서 보존

    const map = new Map<string, GroupedVisitorSession>();

    for (const { row, ts } of ordered) {
      const kstDate = formatKstDate(ts);
      const kstFull = formatKstDateTime(ts);
      const timeOnly = kstFull.slice(11, 19);
      const isBot = row.isBot === "Y";
      const ipMasked = String(row.ipMasked || "unknown");
      const ua = String(row.userAgent || "");
      const key = `${kstDate}|${ipMasked}|${ua}|${isBot ? "Y" : "N"}`;

      let session = map.get(key);
      if (!session) {
        session = {
          key,
          kstDate,
          firstTs: ts,
          lastTs: ts,
          firstKstTime: kstFull,
          lastKstTime: kstFull,
          isBot,
          botName: String(row.botName || ""),
          deviceType: String(row.deviceType || "Desktop"),
          ipMasked,
          userAgent: ua,
          referrerHost: String(row.referrerHost || "직접 유입"),
          referrer: String(row.referrer || ""),
          pages: [],
          pageCount: 0,
          quoteTypes: [],
          hasQuote: false,
        };
        map.set(key, session);
      }

      session.lastTs = Math.max(session.lastTs, ts);
      session.lastKstTime = formatKstDateTime(session.lastTs);

      // 외부 리퍼러가 발견되면 우선 반영 ("내부 이동"이나 "직접 유입"보다 우선)
      const refHost = String(row.referrerHost || "");
      if (
        refHost &&
        refHost !== "내부 이동" &&
        refHost !== "직접 유입" &&
        (session.referrerHost === "직접 유입" || session.referrerHost === "내부 이동")
      ) {
        session.referrerHost = refHost;
        session.referrer = String(row.referrer || "");
      }

      const rawPath = String(row.path || "/");
      if (rawPath === "__EVENT__:BIKE_QUOTE") {
        session.hasQuote = true;
        if (!session.quoteTypes.includes("오토바이")) session.quoteTypes.push("오토바이");
      } else if (rawPath === "__EVENT__:CAR_QUOTE") {
        session.hasQuote = true;
        if (!session.quoteTypes.includes("자동차")) session.quoteTypes.push("자동차");
      } else {
        session.pages.push({
          path: rawPath,
          title: String(row.pageTitle || rawPath),
          time: timeOnly,
        });
        session.pageCount = session.pages.length;
      }
    }

    return Array.from(map.values()).sort((a, b) => b.lastTs - a.lastTs);
  }, [logs]);

  const stats = useMemo(() => {
    const todayStr = formatKstDate(Date.now());
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    let todayHumanVisitors = 0;
    let todayPageViews = 0;
    let todayBots = 0;
    let weekHumanVisitors = 0;
    let weekQuotes = 0;
    let totalQuotes = 0;
    let totalBotSessions = 0;

    for (const s of sessions) {
      if (s.isBot) totalBotSessions++;
      if (s.hasQuote) totalQuotes++;

      if (s.kstDate === todayStr) {
        if (s.isBot) {
          todayBots++;
        } else {
          todayHumanVisitors++;
          todayPageViews += Math.max(1, s.pageCount);
        }
      }
      if (s.lastTs >= sevenDaysAgo) {
        if (!s.isBot) weekHumanVisitors++;
        if (s.hasQuote) weekQuotes++;
      }
    }

    const botRate =
      sessions.length > 0 ? Math.round((totalBotSessions / sessions.length) * 100) : 0;
    return {
      todayHumanVisitors,
      todayPageViews,
      todayBots,
      weekHumanVisitors,
      weekQuotes,
      totalQuotes,
      botRate,
    };
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = sessions.filter((s) => {
      if (filterType === "human" && s.isBot) return false;
      if (filterType === "bot" && !s.isBot) return false;
      if (filterType === "quote" && !s.hasQuote) return false;
      if (!q) return true;
      return (
        s.ipMasked.toLowerCase().includes(q) ||
        s.referrerHost.toLowerCase().includes(q) ||
        s.referrer.toLowerCase().includes(q) ||
        s.userAgent.toLowerCase().includes(q) ||
        s.botName.toLowerCase().includes(q) ||
        s.quoteTypes.some((qt) => qt.toLowerCase().includes(q)) ||
        s.pages.some(
          (p) =>
            p.path.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
        )
      );
    });

    if (sortBy === "quote_first") {
      return [...list].sort((a, b) => {
        if (a.hasQuote !== b.hasQuote) return a.hasQuote ? -1 : 1;
        return b.lastTs - a.lastTs;
      });
    }
    if (sortBy === "pages_desc") {
      return [...list].sort((a, b) => {
        if (b.pageCount !== a.pageCount) return b.pageCount - a.pageCount;
        return b.lastTs - a.lastTs;
      });
    }
    return [...list].sort((a, b) => b.lastTs - a.lastTs);
  }, [sessions, filterType, sortBy, search]);

  const topReferrers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of filteredSessions) {
      const host = s.referrerHost || "직접 유입";
      if (host === "내부 이동") continue;
      counts.set(host, (counts.get(host) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredSessions]);

  const topPages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of filteredSessions) {
      for (const p of s.pages) {
        if (isEventPath(p.path)) continue;
        counts.set(p.path, (counts.get(p.path) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredSessions]);

  const totalPages = Math.max(1, Math.ceil(filteredSessions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredSessions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-5">
      {/* 개인정보 비수집 안내 + 보관 기간 설정 바 */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#001C54]">
            <ShieldCheck className="w-4 h-4 text-[#00388C]" />
            개인정보 비수집 방문자 로그 (동일 방문자 통합 · 한국시간 KST · 상담신청 추적)
          </div>
          <p className="text-xs text-slate-500">
            같은 날짜의 동일 방문자(비식별 IP + 기기)는 1개 행으로 묶어 방문 경로와 상담신청 여부를 한눈에 보여드립니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#00388C]" />
            보관 기간:
          </label>
          <select
            value={retentionDays}
            onChange={(e) => setRetentionDays(Number(e.target.value))}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800"
          >
            {RETENTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={savingRetention}
            onClick={handleSaveRetention}
            className="px-3 py-1.5 rounded-lg bg-[#001C54] hover:bg-[#00388C] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {savingRetention ? "적용 중..." : "저장 및 만료 정리"}
          </button>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            새로고침
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* 요약 카드 4종 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>오늘 방문자 (일반)</span>
            <Users className="w-4 h-4 text-[#00388C]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">
            {stats.todayHumanVisitors.toLocaleString()}명
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            페이지뷰 {stats.todayPageViews}건 · 봇 {stats.todayBots}건
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>최근 7일 방문자</span>
            <Activity className="w-4 h-4 text-[#00388C]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">
            {stats.weekHumanVisitors.toLocaleString()}명
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            최근 7일 상담신청 {stats.weekQuotes}명
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>상담신청 완료 방문자</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {stats.totalQuotes.toLocaleString()}명
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            원본 로그 {totalStored.toLocaleString()}건 ({retentionDays}일 보관)
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>봇/크롤러 비중</span>
            <Bot className="w-4 h-4 text-[#EB3300]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">{stats.botRate}%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            전체 방문자 {sessions.length}건 기준
          </div>
        </div>
      </div>

      {/* 유입경로 TOP 5 & 인기 페이지 TOP 5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-extrabold text-[#001C54]">외부 유입 리퍼러 TOP 5 (방문자 기준)</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {topReferrers.map(([host, count]) => (
              <div key={host} className="py-1.5 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700 truncate">{host}</span>
                <span className="font-extrabold text-[#00388C] shrink-0">{count}명</span>
              </div>
            ))}
            {topReferrers.length === 0 && (
              <p className="py-4 text-center text-slate-400">집계된 유입 기록이 없습니다.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-extrabold text-[#001C54]">인기 방문 경로(Path) TOP 5</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {topPages.map(([p, count]) => (
              <div key={p} className="py-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-slate-700 truncate">{p}</span>
                <span className="font-extrabold text-[#00388C] shrink-0">{count}회</span>
              </div>
            ))}
            {topPages.length === 0 && (
              <p className="py-4 text-center text-slate-400">집계된 방문 기록이 없습니다.</p>
            )}
          </div>
        </div>
      </div>

      {/* 필터 · 정렬 · 통합 방문자 테이블 */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["all", "전체"],
                ["human", "일반 방문자"],
                ["quote", "상담신청만"],
                ["bot", "봇·크롤러"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilterType(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  filterType === key
                    ? key === "quote"
                      ? "bg-emerald-600 text-white"
                      : "bg-[#001C54] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="text-xs text-slate-400 ml-1">({filteredSessions.length}명)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as "latest" | "quote_first" | "pages_desc");
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700"
              >
                <option value="latest">최신 방문순</option>
                <option value="quote_first">상담신청 우선순</option>
                <option value="pages_desc">열람 페이지 많은순</option>
              </select>
            </div>

            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="경로 · 리퍼러 · IP · UA 검색"
                className="w-52 sm:w-60 rounded-lg border border-slate-300 pl-3 pr-8 py-1.5 text-xs outline-none focus:border-[#00388C]"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 whitespace-nowrap">방문 시각 (한국시간)</th>
                <th className="py-2.5 px-3 whitespace-nowrap">구분</th>
                <th className="py-2.5 px-3 whitespace-nowrap">상담신청</th>
                <th className="py-2.5 px-3">방문 경로 (이동 순서)</th>
                <th className="py-2.5 px-3">유입 리퍼러</th>
                <th className="py-2.5 px-3 whitespace-nowrap">비식별 IP</th>
                <th className="py-2.5 px-3">User-Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.map((s) => (
                <tr
                  key={s.key}
                  className={
                    s.hasQuote ? "bg-emerald-50/40 hover:bg-emerald-50/70" : "hover:bg-slate-50"
                  }
                >
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">
                    <div>{s.firstKstTime}</div>
                    {s.lastKstTime !== s.firstKstTime && (
                      <div className="text-[10px] text-slate-400">
                        ~ {s.lastKstTime.slice(11, 19)}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      {s.isBot ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                          봇 · {s.botName || "Bot"}
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#E6EEFB] text-[#00388C] font-bold text-[10px]">
                          일반 ({s.deviceType})
                        </span>
                      )}
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold text-[10px]">
                        {Math.max(1, s.pageCount)}P
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {s.hasQuote ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white font-bold text-[10px]">
                        <CheckCircle2 className="w-3 h-3" />
                        신청 ({s.quoteTypes.join(", ")})
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">-</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 max-w-[300px]">
                    <div className="flex flex-wrap items-center gap-1">
                      {s.pages.map((p, idx) => (
                        <span key={`${p.path}-${idx}`} className="inline-flex items-center gap-1">
                          {idx > 0 && <span className="text-slate-300">→</span>}
                          <span
                            className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[11px]"
                            title={`${p.time} · ${p.title}`}
                          >
                            {p.path}
                          </span>
                        </span>
                      ))}
                      {s.pages.length === 0 && (
                        <span className="text-slate-400 text-[11px]">상담신청 직접 완료</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 max-w-[240px]">
                    {(() => {
                      const info = parseReferrerDisplay(s.referrer);
                      return (
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-700 truncate">
                            {s.referrerHost || "직접 유입"}
                          </div>
                          {info.url && (
                            <a
                              href={info.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={info.url}
                              className="inline-flex items-center gap-1 max-w-full text-[11px] text-[#00388C] hover:underline break-all"
                            >
                              <span className="line-clamp-2">{info.decodedLabel}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          )}
                          {info.campaignTag && (
                            <div className="inline-block px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px] break-all">
                              {info.campaignTag}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">
                    {s.ipMasked}
                  </td>
                  <td
                    className="py-2.5 px-3 max-w-[220px] text-[11px] text-slate-500 truncate"
                    title={s.userAgent}
                  >
                    {s.userAgent || "-"}
                  </td>
                </tr>
              ))}

              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    {loading ? "방문자 로그를 불러오는 중..." : "조건에 맞는 방문자 기록이 없습니다."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-center gap-2 text-xs">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(Math.max(1, safePage - 1))}
              className="px-3 py-1 rounded border border-slate-200 font-bold disabled:opacity-40 cursor-pointer"
            >
              이전
            </button>
            <span className="font-bold text-slate-600">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, safePage + 1))}
              className="px-3 py-1 rounded border border-slate-200 font-bold disabled:opacity-40 cursor-pointer"
            >
              다음
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
