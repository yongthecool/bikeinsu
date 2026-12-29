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
  Bot,
  Clock,
  Globe,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

interface AdminVisitLogsProps {
  auth: AdminAuth;
}

const RETENTION_OPTIONS = [
  { value: 7, label: "7일" },
  { value: 14, label: "14일" },
  { value: 30, label: "30일 (권장)" },
  { value: 60, label: "60일" },
  { value: 90, label: "90일" },
  { value: 180, label: "180일" },
];

function getKstTodayPrefix(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function AdminVisitLogs({ auth }: AdminVisitLogsProps) {
  const [logs, setLogs] = useState<VisitLogRecord[]>([]);
  const [retentionDays, setRetentionDays] = useState<number>(30);
  const [totalStored, setTotalStored] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [savingRetention, setSavingRetention] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [botFilter, setBotFilter] = useState<"all" | "human" | "bot">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await adminFetchVisitLogs(auth, 500);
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

  const stats = useMemo(() => {
    const todayStr = getKstTodayPrefix();
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    let todayHuman = 0;
    let todayBot = 0;
    let weekHuman = 0;
    let weekBot = 0;
    let totalBot = 0;

    for (const row of logs) {
      const isBot = row.isBot === "Y";
      if (isBot) totalBot++;
      const isToday = String(row.visitedAt || "").startsWith(todayStr);
      if (isToday) {
        if (isBot) todayBot++;
        else todayHuman++;
      }
      const ts = Date.parse(row.createdAtIso || "");
      if (!Number.isNaN(ts) && ts >= sevenDaysAgo) {
        if (isBot) weekBot++;
        else weekHuman++;
      }
    }

    const botRate = logs.length > 0 ? Math.round((totalBot / logs.length) * 100) : 0;
    return { todayHuman, todayBot, weekHuman, weekBot, botRate };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((row) => {
      const isBot = row.isBot === "Y";
      if (botFilter === "human" && isBot) return false;
      if (botFilter === "bot" && !isBot) return false;
      if (!q) return true;
      return (
        String(row.path || "").toLowerCase().includes(q) ||
        String(row.pageTitle || "").toLowerCase().includes(q) ||
        String(row.referrerHost || "").toLowerCase().includes(q) ||
        String(row.referrer || "").toLowerCase().includes(q) ||
        String(row.userAgent || "").toLowerCase().includes(q) ||
        String(row.ipMasked || "").toLowerCase().includes(q) ||
        String(row.botName || "").toLowerCase().includes(q)
      );
    });
  }, [logs, botFilter, search]);

  const topReferrers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of filteredLogs) {
      const host = String(r.referrerHost || "직접 유입");
      if (host === "내부 이동") continue;
      counts.set(host, (counts.get(host) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredLogs]);

  const topPages = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of filteredLogs) {
      const p = String(r.path || "/");
      counts.set(p, (counts.get(p) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredLogs]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredLogs.slice(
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
            개인정보 비수집 방문자 로그 (비식별 IP · 봇 구분 · 자동 만료)
          </div>
          <p className="text-xs text-slate-500">
            이름·연락처·계정 정보는 수집하지 않으며, IP는 전송 전 브라우저에서 마스킹(또는 해시) 처리됩니다.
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
            <span>오늘 방문 (일반)</span>
            <Users className="w-4 h-4 text-[#00388C]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">
            {stats.todayHuman.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            봇/크롤러: {stats.todayBot.toLocaleString()}건
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>최근 7일 (일반)</span>
            <Activity className="w-4 h-4 text-[#00388C]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">
            {stats.weekHuman.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            봇/크롤러: {stats.weekBot.toLocaleString()}건
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>전체 보관 로그</span>
            <Globe className="w-4 h-4 text-[#00388C]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">
            {totalStored.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            보관 {retentionDays}일 · 최대 3,000건
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>봇/크롤러 비중</span>
            <Bot className="w-4 h-4 text-[#EB3300]" />
          </div>
          <div className="text-2xl font-black text-[#001C54] mt-1">{stats.botRate}%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            최근 {logs.length}건 기준
          </div>
        </div>
      </div>

      {/* 유입경로 TOP 5 & 인기 페이지 TOP 5 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <h3 className="text-xs font-extrabold text-[#001C54]">외부 유입 리퍼러 TOP 5</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {topReferrers.map(([host, count]) => (
              <div key={host} className="py-1.5 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-700 truncate">{host}</span>
                <span className="font-extrabold text-[#00388C] shrink-0">{count}건</span>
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
                <span className="font-extrabold text-[#00388C] shrink-0">{count}건</span>
              </div>
            ))}
            {topPages.length === 0 && (
              <p className="py-4 text-center text-slate-400">집계된 방문 기록이 없습니다.</p>
            )}
          </div>
        </div>
      </div>

      {/* 필터 및 상세 로그 테이블 */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                ["all", "전체"],
                ["human", "일반 방문자만"],
                ["bot", "봇·크롤러만"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setBotFilter(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  botFilter === key
                    ? "bg-[#001C54] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
            <span className="text-xs text-slate-400 ml-1">({filteredLogs.length}건)</span>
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
              className="w-56 sm:w-64 rounded-lg border border-slate-300 pl-3 pr-8 py-1.5 text-xs outline-none focus:border-[#00388C]"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-2.5 px-3 whitespace-nowrap">방문 시각 (KST)</th>
                <th className="py-2.5 px-3 whitespace-nowrap">구분</th>
                <th className="py-2.5 px-3">방문 페이지 / 경로</th>
                <th className="py-2.5 px-3">유입 리퍼러</th>
                <th className="py-2.5 px-3 whitespace-nowrap">비식별 IP</th>
                <th className="py-2.5 px-3">기기 / User-Agent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageRows.map((row) => {
                const isBot = row.isBot === "Y";
                return (
                  <tr key={String(row.id)} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono">
                      {String(row.visitedAt || "").slice(0, 19)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {isBot ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                          봇 · {row.botName || "Bot"}
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded bg-[#E6EEFB] text-[#00388C] font-bold text-[10px]">
                          일반 ({row.deviceType || "Desktop"})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 max-w-[240px]">
                      <div className="font-mono font-bold text-slate-800 truncate">
                        {row.path || "/"}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {row.pageTitle || "-"}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 max-w-[180px]">
                      <div className="font-semibold text-slate-700 truncate">
                        {row.referrerHost || "직접 유입"}
                      </div>
                      {row.referrer && (
                        <div
                          className="text-[10px] text-slate-400 truncate"
                          title={row.referrer}
                        >
                          {row.referrer}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono text-slate-600">
                      {row.ipMasked || "unknown"}
                    </td>
                    <td
                      className="py-2.5 px-3 max-w-[260px] text-[11px] text-slate-500 truncate"
                      title={row.userAgent}
                    >
                      {row.userAgent || "-"}
                    </td>
                  </tr>
                );
              })}

              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    {loading ? "방문자 로그를 불러오는 중..." : "기록된 방문자 로그가 없습니다."}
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

