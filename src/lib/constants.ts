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
  { name: "현대해상", short: "현대", color: "#F37321", bg: "#FFF4EC" },
  { name: "DB손해보험", short: "DB", color: "#008542", bg: "#ECF8F1" },
  { name: "KB손해보험", short: "KB", color: "#FFBC00", bg: "#FFFBEB", textColor: "#5A4500" },
  { name: "삼성화재", short: "삼성", color: "#1428A0", bg: "#EEF1FC" },
  { name: "메리츠화재", short: "메리츠", color: "#E60012", bg: "#FEF0F1" },
];

export const INSURER_CALL_CENTERS = [
  { name: "현대해상", tel: "1588-5656", partner: true },
  { name: "DB손해보험 (구 동부화재)", tel: "1588-0100", partner: true },
  { name: "KB손해보험 (구 LIG화재)", tel: "1544-0077", partner: true },
  { name: "삼성화재", tel: "1588-5114", partner: true },
  { name: "메리츠화재", tel: "1566-7711", partner: true },
  { name: "한화손해보험", tel: "1566-8000", partner: false },
  { name: "흥국화재", tel: "1688-3550", partner: false },
  { name: "롯데손해보험", tel: "1588-3344", partner: false },
  { name: "MG손해보험 (구 그린화재)", tel: "1588-5959", partner: false },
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

