interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "md" | "sm";
}

/**
 * 오토바이보험넷 전용 금융권 브랜드 심볼 (방패 + 오토바이 실루엣 + 비교견적 레드 포인트)
 * CI 컬러: Deep Blue (#001C54), Blue (#00388C), Red (#EB3300)
 */
export function BrandSymbol({
  className = "w-11 h-11",
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`shieldBg-${variant}`} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={variant === "light" ? "#001C54" : "#00388C"} />
          <stop offset="100%" stopColor={variant === "light" ? "#00388C" : "#002366"} />
        </linearGradient>
      </defs>

      {/* 금융 신뢰 방패 외곽 */}
      <path
        d="M32 4L55 12.5V30.5C55 44.8 45.2 55.3 32 60C18.8 55.3 9 44.8 9 30.5V12.5L32 4Z"
        fill={`url(#shieldBg-${variant})`}
        stroke={variant === "light" ? "#001C54" : "rgba(255,255,255,0.25)"}
        strokeWidth="1.5"
      />

      {/* 내부 정교한 금융 엠블럼 테두리 */}
      <path
        d="M32 8.2L51 15.2V30.2C51 42.2 42.7 51.1 32 55.3C21.3 51.1 13 42.2 13 30.2V15.2L32 8.2Z"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />

      {/* 상단 SGI RED 신뢰·신속 비교견적 악센트 바 */}
      <path
        d="M22 16.5H42"
        stroke="#EB3300"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* 정갈한 오토바이 실루엣 (화이트) */}
      {/* 뒷바퀴 */}
      <circle cx="22.5" cy="39" r="5.5" stroke="#FFFFFF" strokeWidth="2.6" />
      <circle cx="22.5" cy="39" r="1.5" fill="#FFFFFF" />
      {/* 앞바퀴 */}
      <circle cx="42.5" cy="39" r="5.5" stroke="#FFFFFF" strokeWidth="2.6" />
      <circle cx="42.5" cy="39" r="1.5" fill="#FFFFFF" />

      {/* 오토바이 차체 프레임 & 핸들 */}
      <path
        d="M22.5 39L28 31H35.5L40 24.5H43.5"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 프론트 포크 */}
      <path
        d="M38.5 27.5L42.5 39"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* 연료탱크 & 시트 라인 */}
      <path
        d="M20.5 31.5H27.5L32.5 27.5H38.5"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 하단 엔진/비교견적 체크 라인 포인트 */}
      <path
        d="M28 39H35.5"
        stroke="#EB3300"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function BrandLogo({ variant = "light", size = "md" }: BrandLogoProps) {
  const isDark = variant === "dark";
  const symbolSize = size === "sm" ? "w-10 h-10" : "w-11 h-11 sm:w-12 sm:h-12";

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <BrandSymbol className={symbolSize} variant={variant} />
      <div>
        <div
          className={`${size === "sm" ? "text-lg" : "text-xl sm:text-2xl"
            } font-extrabold tracking-tight leading-none ${isDark ? "text-white" : "text-[#001C54]"
            }`}
        >
          오토바이
          <span className={isDark ? "text-sky-300" : "text-[#00388C]"}>보험넷</span>
        </div>
        <div
          className={`text-[10px] sm:text-[11px] font-semibold mt-1 tracking-wider flex items-center gap-1.5 ${isDark ? "text-slate-400" : "text-slate-500"
            }`}
        >
          <span>오토바이보험</span>
          <span className="inline-block w-1 h-1 rounded-full bg-[#EB3300]" />
          <span>실시간 비교견적</span>
        </div>
      </div>
    </div>
  );
}

