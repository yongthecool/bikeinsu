interface KakaoTalkIconProps {
  className?: string;
  showBadge?: boolean;
}

/**
 * 첨부된 1:1 카카오톡 상담 이미지 스타일의 공식 TALK 심볼 아이콘
 * (노란 라운드 사각 배경 + 진한 갈색 TALK 말풍선 + 선택적 1:1 레드 배지)
 */
export default function KakaoTalkIcon({
  className = "w-7 h-7",
  showBadge = false,
}: KakaoTalkIconProps) {
  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]"
        aria-hidden="true"
      >
        {/* 노란색 라운드 사각 아이콘 배경 */}
        <rect width="64" height="64" rx="16" fill="#FEE500" />
        {/* 카카오톡 말풍선 */}
        <path
          d="M32 14C19.85 14 10 21.68 10 31.15C10 37.3 14.12 42.7 20.32 45.72L17.95 54.45C17.75 55.18 18.58 55.76 19.22 55.34L29.45 48.6C30.29 48.68 31.14 48.72 32 48.72C44.15 48.72 54 41.04 54 31.57C54 22.1 44.15 14 32 14Z"
          fill="#3A1D1D"
        />
        {/* TALK 텍스트 */}
        <text
          x="32"
          y="36.5"
          textAnchor="middle"
          fill="#FEE500"
          fontSize="13.5"
          fontWeight="900"
          fontFamily="Arial, Helvetica, sans-serif"
          letterSpacing="-0.4"
        >
          TALK
        </text>
      </svg>

      {showBadge && (
        <span className="absolute -top-1 -right-1 px-1 py-0.2 rounded-full bg-[#EB3300] text-white text-[9px] font-black leading-tight shadow-xs">
          1:1
        </span>
      )}
    </span>
  );
}

