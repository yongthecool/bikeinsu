"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { recordVisitLog } from "@/lib/gas-client";

const IP_CACHE_KEY = "bikeinsu_anon_ip_v1";
// 환경변수 NEXT_PUBLIC_VISIT_IP_MODE="hash" 설정 시 SHA-256 해시, 기본값은 마스킹(mask)
const IP_MODE: "mask" | "hash" =
  process.env.NEXT_PUBLIC_VISIT_IP_MODE === "hash" ? "hash" : "mask";

const BOT_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "Naver Yeti", regex: /Yeti|NaverBot/i },
  { name: "Googlebot", regex: /Googlebot|AdsBot-Google|Google-InspectionTool/i },
  { name: "Daum/Kakao", regex: /Daum|Daumoa|kakaotalk-scrap/i },
  { name: "Bingbot", regex: /bingbot|msnbot/i },
  { name: "Applebot", regex: /Applebot/i },
  { name: "SNS Preview", regex: /facebookexternalhit|Twitterbot|Slackbot|LinkedInBot|Discordbot/i },
  { name: "AI/Search Crawler", regex: /YandexBot|Baiduspider|DuckDuckBot|GPTBot|ClaudeBot|Bytespider|AhrefsBot|SemrushBot/i },
  { name: "Automated/Script", regex: /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Selenium|curl\/|wget|python-requests|axios|Go-http-client/i },
  { name: "Generic Bot", regex: /\b(bot|crawler|spider|scraper)\b/i },
];

function detectBot(ua: string): { isBot: boolean; botName: string } {
  for (const p of BOT_PATTERNS) {
    if (p.regex.test(ua)) {
      return { isBot: true, botName: p.name };
    }
  }
  if (typeof navigator !== "undefined" && navigator.webdriver) {
    return { isBot: true, botName: "WebDriver" };
  }
  return { isBot: false, botName: "" };
}

function detectDevice(ua: string, isBot: boolean): string {
  if (isBot) return "Bot";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "Tablet";
  if (/Mobile|Android|iPhone|iPod|BlackBerry|IEMobile/i.test(ua)) return "Mobile";
  return "Desktop";
}

function maskIpAddress(ip: string): string {
  if (!ip) return "unknown";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.*.*`;
  }
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return `${parts.slice(0, 3).join(":")}:*`;
  }
  return "masked";
}

async function hashIpAddress(ip: string): Promise<string> {
  if (!ip || typeof crypto === "undefined" || !crypto.subtle) {
    return maskIpAddress(ip);
  }
  const data = new TextEncoder().encode(`bikeinsu-salt-v1:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `h_${hex.slice(0, 12)}`;
}

async function getAnonymizedIp(): Promise<string> {
  if (typeof window === "undefined") return "unknown";
  try {
    const cached = sessionStorage.getItem(IP_CACHE_KEY);
    if (cached) return cached;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return "unknown";
    const json = (await res.json()) as { ip?: string };
    const rawIp = String(json.ip || "").trim();
    if (!rawIp) return "unknown";

    const anon =
      IP_MODE === "hash" ? await hashIpAddress(rawIp) : maskIpAddress(rawIp);
    sessionStorage.setItem(IP_CACHE_KEY, anon);
    return anon;
  } catch {
    return "unknown";
  }
}

function parseReferrerHost(ref: string): string {
  if (!ref) return "직접 유입";
  try {
    const u = new URL(ref);
    if (u.hostname.endsWith("bikeinsu.net") || u.hostname === "localhost") {
      return "내부 이동";
    }
    return u.hostname;
  } catch {
    return "직접 유입";
  }
}

/**
 * 광고·홍보 유입 파라미터(비개인정보 허용목록만) 추출
 */
function extractCampaignTags(): { hostLabel: string; tagText: string } {
  if (typeof window === "undefined" || !window.location.search) {
    return { hostLabel: "", tagText: "" };
  }
  const params = new URLSearchParams(window.location.search);
  const tags: string[] = [];
  let hostLabel = "";

  const nKeyword = params.get("n_keyword") || params.get("n_query");
  const utmSource = params.get("utm_source");
  const utmMedium = params.get("utm_medium");
  const utmCampaign = params.get("utm_campaign");
  const utmTerm = params.get("utm_term");
  const utmContent = params.get("utm_content");
  const hasGclid = params.has("gclid");
  const hasFbclid = params.has("fbclid");

  if (nKeyword) {
    tags.push(`키워드:${nKeyword}`);
    hostLabel = `네이버 파워링크 (${nKeyword})`;
  }
  if (utmSource) {
    tags.push(`source:${utmSource}`);
    if (!hostLabel) hostLabel = `홍보(${utmSource})`;
  }
  if (utmMedium) tags.push(`medium:${utmMedium}`);
  if (utmCampaign) tags.push(`campaign:${utmCampaign}`);
  if (utmTerm) tags.push(`term:${utmTerm}`);
  if (utmContent) tags.push(`content:${utmContent}`);
  if (hasGclid) {
    tags.push("Google Ads");
    if (!hostLabel) hostLabel = "구글 광고";
  }
  if (hasFbclid) {
    tags.push("Meta Ads");
    if (!hostLabel) hostLabel = "페이스북/인스타";
  }

  return { hostLabel, tagText: tags.join(" · ") };
}

export default function VisitTracker() {
  const pathname = usePathname();
  const lastLoggedRef = useRef<{ path: string; ts: number }>({ path: "", ts: 0 });

  useEffect(() => {
    if (!pathname) return;
    // 관리자 페이지는 방문자 로그에서 제외
    if (pathname.startsWith("/admin")) return;

    const now = Date.now();
    if (
      lastLoggedRef.current.path === pathname &&
      now - lastLoggedRef.current.ts < 5000
    ) {
      return;
    }
    lastLoggedRef.current = { path: pathname, ts: now };

    const timer = setTimeout(async () => {
      const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
      const ref = typeof document !== "undefined" ? document.referrer || "" : "";
      const pageTitle = typeof document !== "undefined" ? document.title || pathname : pathname;
      const { isBot, botName } = detectBot(ua);
      const deviceType = detectDevice(ua, isBot);
      const ipMasked = await getAnonymizedIp();
      const baseHost = parseReferrerHost(ref);
      const { hostLabel, tagText } = extractCampaignTags();
      const finalHost =
        hostLabel && (baseHost === "직접 유입" || baseHost === "내부 이동")
          ? hostLabel
          : baseHost;
      const finalReferrer = tagText
        ? ref
          ? `${ref} | ${tagText}`
          : `TAG:${tagText}`
        : ref;

      await recordVisitLog({
        path: pathname,
        pageTitle,
        referrer: finalReferrer,
        referrerHost: finalHost,
        userAgent: ua,
        deviceType,
        ipMasked,
        ipMode: IP_MODE,
        isBot,
        botName,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}

/**
 * 상담신청 완료 시 개인정보 없이 익명 전환 이벤트만 방문자 로그에 기록합니다.
 */
export async function trackQuoteSubmittedEvent(quoteType: "BIKE" | "CAR"): Promise<void> {
  try {
    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const ref = typeof document !== "undefined" ? document.referrer || "" : "";
    const { isBot, botName } = detectBot(ua);
    const deviceType = detectDevice(ua, isBot);
    const ipMasked = await getAnonymizedIp();

    await recordVisitLog({
      path: quoteType === "BIKE" ? "__EVENT__:BIKE_QUOTE" : "__EVENT__:CAR_QUOTE",
      pageTitle: quoteType === "BIKE" ? "오토바이 상담신청 완료" : "자동차 상담신청 완료",
      referrer: ref,
      referrerHost: parseReferrerHost(ref),
      userAgent: ua,
      deviceType,
      ipMasked,
      ipMode: IP_MODE,
      isBot,
      botName,
    });
  } catch {
    // ignore tracking error
  }
}

