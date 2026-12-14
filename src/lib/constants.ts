export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}

export const SITE_INFO = {
  name: "오토바이보험넷",
  fullName: "오토바이보험비교견적 (주)인포유금융서비스(폴라리스)",
  phone: "1599-0524",
  fax: "0505-990-8800",
  email: "5990524@naver.com",
  address: "서울시 강남구 역삼로111",
  businessNumber: "220-87-92532",
  agencyNumber: "2009-121179",
  legalNotice: "보험업법 제87조에 의한 금융감독원 허가업체입니다.",
  kakaoUrl: "https://open.kakao.com/o/sp4PTMZi",
  eCleanUrl: "https://www.e-cleanins.or.kr",
  domain: "https://www.bikeinsu.net",
};

export const PARTNER_INSURERS = [
  { name: "현대해상", short: "현대", logo: "/images/insurers/hyundai.png" },
  { name: "DB손해보험", short: "DB", logo: "/images/insurers/db.png" },
  { name: "KB손해보험", short: "KB", logo: "/images/insurers/kb.png" },
  { name: "삼성화재", short: "삼성", logo: "/images/insurers/samsung.png" },
  { name: "메리츠화재", short: "메리츠", logo: "/images/insurers/meritz.png" },
];

export const INSURER_CALL_CENTERS = [
  { name: "현대해상", tel: "1588-5656", partner: true, logo: "/images/insurers/hyundai.png" },
  { name: "DB손해보험 (구 동부화재)", tel: "1588-0100", partner: true, logo: "/images/insurers/db.png" },
  { name: "KB손해보험 (구 LIG화재)", tel: "1544-0077", partner: true, logo: "/images/insurers/kb.png" },
  { name: "삼성화재", tel: "1588-5114", partner: true, logo: "/images/insurers/samsung.png" },
  { name: "메리츠화재", tel: "1566-7711", partner: true, logo: "/images/insurers/meritz.png" },
  { name: "한화손해보험", tel: "1566-8000", partner: false, logo: "/images/insurers/hanwha.png" },
];

export const BIKE_FORM_OPTIONS = {
  displacement: [
    "소형A / 50cc 미만",
    "소형B / 50cc~100cc",
    "중형 / 101cc~260cc",
    "대형 / 260cc 초과",
  ],
  usageType: [
    "가정용",
    "비유상운송용(업무용)",
    "유상운송용(배달/퀵)",
  ],
  discountGrade: [
    "11Z(신규)",
    "12Z",
    "13Z",
    "14Z",
    "15Z",
    "16Z",
    "17Z",
    "18Z 이상",
    "10Z 이하(할증)",
  ],
  career: ["1년미만", "1년이상", "2년이상", "3년이상"],
  violation: ["기본", "할인(무사고/무위반)", "할증(법규위반)"],
  ageLimit: [
    "전연령",
    "만21세이상",
    "만24세이상",
    "만26세이상",
    "만30세이상",
    "만35세이상",
    "만43세이상",
    "만48세이상",
  ],
  driverLimit: ["누구나", "기명피보험자 1인", "부부한정", "가족한정"],
  propertyDamage: ["50만원", "100만원", "150만원", "200만원"],
};

export const CREDIT_CARD_BENEFITS = [
  { card: "신한카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "삼성카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "KB국민카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "현대카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "롯데카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "하나카드", months: "2~3개월 무이자", note: "5만원 이상 결제 시" },
  { card: "우리카드", months: "2~4개월 무이자", note: "5만원 이상 결제 시" },
  { card: "NH농협카드", months: "2~4개월 무이자", note: "5만원 이상 결제 시" },
];

export function maskCustomerName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "고**";
  return `${trimmed[0]}**`;
}

export function extractBirthYearLabel(birthDate: string): string {
  const digits = birthDate.replace(/\D/g, "");
  if (digits.length >= 2) {
    return `${digits.slice(0, 2)}년생`;
  }
  return "";
}

export function extractCcShortLabel(displacement: string): string {
  if (displacement.includes("50cc 미만")) return "50cc미만";
  if (displacement.includes("50cc~100cc")) return "100cc";
  if (displacement.includes("101cc~260cc")) return "125~250cc";
  if (displacement.includes("260cc 초과")) return "260cc초과";
  return displacement;
}

/**
 * 한국시간(KST) 기준 YYYY-MM-DD 날짜 문자열 반환
 */
function getKstDateString(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * 상담신청 당일은 '견적요청' 유지,
 * 신청일 다음날 한국시간 자정(00:00) 이후에는 자동으로 '상담완료' 표시
 */
export function resolveQuoteStatus(status: string, createdAt: Date | string): string {
  const created = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  if (Number.isNaN(created.getTime())) return status;

  const createdDay = getKstDateString(created);
  const today = getKstDateString(new Date());

  if (createdDay < today && (status === "견적요청" || status === "상담중")) {
    return "상담완료";
  }
  return status;
}

