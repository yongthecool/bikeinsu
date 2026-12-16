import { withBasePath } from "@/lib/constants";

export type AccidentHistoryType =
  | "기본"
  | "3년이상 무사고"
  | "3년사고유 & 1년사고무"
  | "3년사고유 & 1년사고유";

export interface RateLookupInput {
  birthDate: string;
  displacement: string;
  usageType: string;
  discountGrade: string;
  career: string;
  ageLimit: string;
  driverLimit: string;
  propertyDamage: string;
  // 관리자 전용 추가 옵션
  violationDiscount?: boolean; // 법규위반 할인적용 (-0.6%)
  modelYear?: number;
  accidentHistory?: AccidentHistoryType;
  dbUnder120cc?: boolean;
}

export interface InsurerPriceRow {
  label: string; // 일반: A사~D사 / 관리자: 현대, 동부, 메리츠, KB, 삼성
  price: number;
  diff: number; // 0이면 최저가
}

export interface CoverageTable {
  title: string;
  rows: InsurerPriceRow[];
}

export interface BikeRateResult {
  age: number;
  matchedCondition: string;
  basicTables: CoverageTable[];
  infiniteTables: CoverageTable[];
  jasoTables: CoverageTable[];
}

const ANON_LABELS = ["A사", "B사", "C사", "D사", "E사"];
const INSURER_NAMES = ["현대", "동부", "메리츠", "KB", "삼성"] as const;
type InsurerName = (typeof INSURER_NAMES)[number];

/**
 * 원본 PHP(class sheet)의 5개 보험사별 사고이력·년식·배기량 계수를 소수점까지 100% 동일 구현
 */
function getAccidentFactors(accident: AccidentHistoryType | undefined, isHome: boolean) {
  if (accident === "3년이상 무사고") {
    return {
      KB: 0.958,
      동부: isHome ? 0.834 : 0.953,
      메리츠: 0.92,
      현대: 0.971,
      삼성: 1,
    };
  }
  if (accident === "3년사고유 & 1년사고무") {
    return {
      KB: 1.11,
      동부: isHome ? 1.423 : 1.086,
      메리츠: 1.24,
      현대: 1.033,
      삼성: 1,
    };
  }
  if (accident === "3년사고유 & 1년사고유") {
    return {
      KB: 1.402,
      동부: isHome ? 1.744 : 1.251,
      메리츠: 1.52,
      현대: 1.1,
      삼성: 1,
    };
  }
  return { KB: 1, 동부: 1, 메리츠: 1, 현대: 1, 삼성: 1 };
}

function getYearFactors(modelYear: number | undefined, isHome: boolean) {
  const currentYear = new Date().getFullYear();
  const targetYear = modelYear ?? currentYear;
  const diff = currentYear - targetYear;

  if (diff === 0) {
    return {
      메리츠: 1,
      KB: 1,
      삼성: 1,
      현대: 1,
      동부: isHome ? 1.021404 : 1.05356928,
    };
  }
  if (diff === 1) {
    return {
      메리츠: 1,
      KB: 0.98,
      삼성: 1,
      현대: 1,
      동부: isHome ? 1.021404 : 1.05356928,
    };
  }
  if (diff === 2) {
    return {
      메리츠: 1,
      KB: 0.95,
      삼성: 1,
      현대: 1,
      동부: isHome ? 1.021404 : 1.05356928,
    };
  }
  if (diff === 3) {
    return {
      메리츠: 1,
      KB: 0.94,
      삼성: 1,
      현대: 0.88,
      동부: isHome ? 1.021404 : 1.05356928,
    };
  }
  if (diff === 4) {
    return {
      메리츠: 1,
      KB: 0.92,
      삼성: 1,
      현대: 0.88,
      동부: isHome ? 0.970238 : 1.00079505,
    };
  }
  if (diff === 5 || diff === 6) {
    return {
      메리츠: 0.868851,
      KB: 0.92,
      삼성: 0.91,
      현대: 0.88,
      동부: isHome ? 0.970238 : 1.00079505,
    };
  }
  if (diff === 7) {
    return {
      메리츠: 0.868851,
      KB: 0.91,
      삼성: 0.91,
      현대: 0.78,
      동부: isHome ? 0.904273 : 0.93278845,
    };
  }
  if (diff >= 8 && diff <= 10) {
    return {
      메리츠: 0.8288059,
      KB: 0.91,
      삼성: 0.91,
      현대: 0.78,
      동부: isHome ? 0.904273 : 0.93278845,
    };
  }
  return { 메리츠: 1, KB: 1, 삼성: 1, 현대: 1, 동부: 1 };
}

export function calculateAgeFromBirthDate(birthDate: string): number {
  const digits = birthDate.replace(/\D/g, "");
  const now = new Date();
  const currentYear = now.getFullYear();

  let year = 1985;
  let month = 1;
  let day = 1;

  if (digits.length >= 8) {
    year = Number(digits.slice(0, 4));
    month = Number(digits.slice(4, 6)) || 1;
    day = Number(digits.slice(6, 8)) || 1;
  } else if (digits.length >= 6) {
    const yy = Number(digits.slice(0, 2));
    const currentYY = currentYear % 100;
    year = yy <= currentYY ? 2000 + yy : 1900 + yy;
    month = Number(digits.slice(2, 4)) || 1;
    day = Number(digits.slice(4, 6)) || 1;
  }

  let age = currentYear - year;
  const m = now.getMonth() + 1 - month;
  if (m < 0 || (m === 0 && now.getDate() < day)) {
    age--;
  }
  return Math.max(18, Math.min(85, age));
}

function mapAgeBucket(age: number): string {
  if (age >= 56) return "56";
  if (age >= 49) return "55";
  if (age >= 44) return "48";
  if (age >= 36) return "43";
  if (age >= 31) return "35";
  if (age >= 27) return "30";
  if (age >= 24) return "26";
  return "23";
}

function mapUsage(usageType: string): string {
  if (
    usageType.includes("퀵") ||
    usageType.includes("렌트") ||
    (usageType.includes("유상") && !usageType.includes("비유상"))
  ) {
    return "paid";
  }
  if (
    usageType.includes("배달") ||
    usageType.includes("비유상") ||
    usageType.includes("업무")
  ) {
    return "biz";
  }
  return "home";
}

function mapCc(displacement: string): string {
  if (
    displacement.includes("50cc 미만") ||
    displacement.includes("소형A") ||
    displacement.includes("4KW 이하")
  ) {
    return "50";
  }
  if (
    displacement.includes("50cc~100cc") ||
    displacement.includes("소형B") ||
    displacement.includes("11KW이하")
  ) {
    return "100";
  }
  if (
    displacement.includes("260cc 초과") ||
    displacement.includes("250cc 초과") ||
    displacement.includes("대형") ||
    displacement.includes("15KW 초과")
  ) {
    return "251";
  }
  return "250";
}

function mapDriver(driverLimit: string): string {
  if (driverLimit.includes("1인") || driverLimit.includes("기명")) return "just";
  if (driverLimit.includes("가족") || driverLimit.includes("부부")) return "fam";
  return "any";
}

function mapProp(propertyDamage: string): string {
  return propertyDamage.includes("200") ? "200" : "50";
}

function mapAgeLimit(ageLimit: string): string {
  if (ageLimit.includes("21")) return "21세";
  if (ageLimit.includes("24")) return "24세";
  if (ageLimit.includes("26")) return "26세";
  if (ageLimit.includes("30")) return "30세";
  if (ageLimit.includes("35")) return "35세";
  if (ageLimit.includes("43")) return "43세";
  if (ageLimit.includes("48")) return "48세";
  return "전연령";
}

function mapCareer(career: string): string {
  if (career.includes("3년이상")) return "3년이상";
  if (career.includes("3년미만") || career.includes("2년이상")) return "3년미만";
  if (career.includes("2년미만") || career.includes("1년이상")) return "2년미만";
  return "1년미만";
}

function mapGrade(discountGrade: string): string {
  const match = discountGrade.toLowerCase().match(/1[1-9]z/);
  return match ? match[0] : "11z";
}

function applyPhpFormula(
  basePrice: number,
  insurerName: InsurerName | "기타",
  input: RateLookupInput,
  isHome: boolean
): number {
  if (insurerName === "기타") return Math.round(basePrice);

  const acc = getAccidentFactors(input.accidentHistory, isHome);
  const yr = getYearFactors(input.modelYear, isHome);
  const dbCc = input.dbUnder120cc ? 0.884 : 1;
  const violation = input.violationDiscount ? 0.994 : 1;

  let computed = basePrice;
  if (insurerName === "메리츠") {
    computed = basePrice * yr.메리츠 * acc.메리츠 * violation;
  } else if (insurerName === "KB") {
    computed = basePrice * yr.KB * acc.KB * violation;
  } else if (insurerName === "동부") {
    computed = basePrice * acc.동부 * yr.동부 * dbCc * violation;
  } else if (insurerName === "삼성") {
    computed = basePrice * yr.삼성 * violation;
  } else if (insurerName === "현대") {
    computed = basePrice * acc.현대 * yr.현대 * violation;
  }

  return Math.round(computed);
}

function buildCoverageTable(
  title: string,
  priceMatrix: number[][],
  priceColIndex: number,
  revealInsurer: boolean,
  input: RateLookupInput,
  isHome: boolean
): CoverageTable {
  const items = priceMatrix
    .map((arr) => {
      const hasInsurerPrefix = arr.length >= 13;
      const insurerIdx = hasInsurerPrefix ? arr[0] : -1;
      const rawPrice = hasInsurerPrefix ? arr[priceColIndex + 1] : arr[priceColIndex];
      const insurerName: InsurerName | "기타" = INSURER_NAMES[insurerIdx] || "기타";
      // 일반 고객용과 관리자용 모두 동일한 PHP 공식(동부 기본 보정 포함) 적용
      const adjustedPrice = applyPhpFormula(Number(rawPrice) || 0, insurerName, input, isHome);
      return {
        insurerName,
        price: adjustedPrice,
      };
    })
    .filter((item) => item.price > 0)
    .sort((a, b) => a.price - b.price);

  const sliced = revealInsurer ? items.slice(0, 5) : items.slice(0, 4);
  const minPrice = sliced[0]?.price || 0;

  const rows: InsurerPriceRow[] = sliced.map((item, idx) => ({
    label: revealInsurer ? item.insurerName : ANON_LABELS[idx] || `${idx + 1}사`,
    price: item.price,
    diff: idx === 0 ? 0 : item.price - minPrice,
  }));

  return { title, rows };
}

export async function lookupBikeRates(
  input: RateLookupInput,
  options?: { revealInsurer?: boolean }
): Promise<BikeRateResult | null> {
  const revealInsurer = Boolean(options?.revealInsurer);
  const age = calculateAgeFromBirthDate(input.birthDate);
  const ageBucket = mapAgeBucket(age);
  const usage = mapUsage(input.usageType);
  const isHome = usage === "home";
  const cc = mapCc(input.displacement);
  const driver = mapDriver(input.driverLimit);
  const prop = mapProp(input.propertyDamage);
  const ageLimit = mapAgeLimit(input.ageLimit);
  const career = mapCareer(input.career);
  const grade = mapGrade(input.discountGrade);

  const fileKey = `${usage}_${cc}_${driver}_${prop}_${ageBucket}`;
  const url = withBasePath(`/rates/${fileKey}.json`);

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, number[][]>;

    const exactKey = `${ageLimit}|${career}|${grade}`;
    const fallbackKeys = [
      exactKey,
      `${ageLimit}|${career}|11z`,
      `전연령|${career}|${grade}`,
      `전연령|1년미만|11z`,
      Object.keys(data)[0],
    ];

    let matrix: number[][] | undefined;
    for (const k of fallbackKeys) {
      if (k && data[k] && data[k].length > 0) {
        matrix = data[k];
        break;
      }
    }

    if (!matrix) return null;

    const basicTables: CoverageTable[] = [
      buildCoverageTable("책임보험+대물2천", matrix, 0, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물3천", matrix, 1, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물5천", matrix, 2, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물1억", matrix, 3, revealInsurer, input, isHome),
    ];

    const infiniteTables: CoverageTable[] = [
      buildCoverageTable("책임보험+대물2천+대인무한추가", matrix, 4, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물3천+대인무한추가", matrix, 5, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물5천+대인무한추가", matrix, 6, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물1억+대인무한추가", matrix, 7, revealInsurer, input, isHome),
    ];

    const jasoTables: CoverageTable[] = [
      buildCoverageTable("책임보험+대물2천+대인무한+자손추가", matrix, 8, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물3천+대인무한+자손추가", matrix, 9, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물5천+대인무한+자손추가", matrix, 10, revealInsurer, input, isHome),
      buildCoverageTable("책임보험+대물1억+대인무한+자손추가", matrix, 11, revealInsurer, input, isHome),
    ];

    const extraParts: string[] = [];
    if (input.modelYear) extraParts.push(`${input.modelYear}년식`);
    if (input.accidentHistory && input.accidentHistory !== "기본") {
      extraParts.push(input.accidentHistory);
    }
    if (input.dbUnder120cc) extraParts.push("동부 101~120cc이하(88.4%)");
    if (input.violationDiscount) extraParts.push("법규위반 할인(-0.6%)");

    return {
      age,
      matchedCondition: [
        `만 ${age}세`,
        input.displacement,
        input.usageType,
        input.ageLimit,
        input.driverLimit,
        input.career,
        input.discountGrade,
        ...extraParts,
      ].join(" · "),
      basicTables,
      infiniteTables,
      jasoTables,
    };
  } catch (error) {
    console.error("Rate lookup error:", error);
    return null;
  }
}
