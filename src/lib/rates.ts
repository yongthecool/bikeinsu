import { withBasePath } from "@/lib/constants";

export interface RateLookupInput {
  birthDate: string;
  displacement: string;
  usageType: string;
  discountGrade: string;
  career: string;
  ageLimit: string;
  driverLimit: string;
  propertyDamage: string;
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
const INSURER_NAMES = ["현대", "동부", "메리츠", "KB", "삼성"];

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
  if (age <= 25) return "23";
  if (age <= 29) return "26";
  if (age <= 34) return "30";
  if (age <= 42) return "35";
  if (age <= 47) return "43";
  if (age <= 54) return "48";
  if (age === 55) return "55";
  return "56";
}

function mapUsage(usageType: string): string {
  if (usageType.includes("유상") && !usageType.includes("비유상")) return "paid";
  if (usageType.includes("비유상") || usageType.includes("업무")) return "biz";
  return "home";
}

function mapCc(displacement: string): string {
  if (displacement.includes("50cc 미만") || displacement.includes("소형A")) return "50";
  if (displacement.includes("50cc~100cc") || displacement.includes("소형B")) return "100";
  if (displacement.includes("260cc 초과") || displacement.includes("대형")) return "251";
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

function buildCoverageTable(
  title: string,
  priceMatrix: number[][],
  priceColIndex: number,
  revealInsurer: boolean
): CoverageTable {
  // priceMatrix 각 행: [insurerIndex(0~4), price0, price1, ..., price11]
  const items = priceMatrix
    .map((arr) => {
      const hasInsurerPrefix = arr.length >= 13;
      const insurerIdx = hasInsurerPrefix ? arr[0] : -1;
      const price = hasInsurerPrefix ? arr[priceColIndex + 1] : arr[priceColIndex];
      return {
        insurerName: INSURER_NAMES[insurerIdx] || "기타",
        price: Number(price) || 0,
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
      buildCoverageTable("책임보험+대물2천", matrix, 0, revealInsurer),
      buildCoverageTable("책임보험+대물3천", matrix, 1, revealInsurer),
      buildCoverageTable("책임보험+대물5천", matrix, 2, revealInsurer),
      buildCoverageTable("책임보험+대물1억", matrix, 3, revealInsurer),
    ];

    const infiniteTables: CoverageTable[] = [
      buildCoverageTable("책임보험+대물2천+대인무한추가", matrix, 4, revealInsurer),
      buildCoverageTable("책임보험+대물3천+대인무한추가", matrix, 5, revealInsurer),
      buildCoverageTable("책임보험+대물5천+대인무한추가", matrix, 6, revealInsurer),
      buildCoverageTable("책임보험+대물1억+대인무한추가", matrix, 7, revealInsurer),
    ];

    const jasoTables: CoverageTable[] = [
      buildCoverageTable("책임보험+대물2천+대인무한+자손추가", matrix, 8, revealInsurer),
      buildCoverageTable("책임보험+대물3천+대인무한+자손추가", matrix, 9, revealInsurer),
      buildCoverageTable("책임보험+대물5천+대인무한+자손추가", matrix, 10, revealInsurer),
      buildCoverageTable("책임보험+대물1억+대인무한+자손추가", matrix, 11, revealInsurer),
    ];

    return {
      age,
      matchedCondition: `만 ${age}세 · ${input.displacement} · ${input.usageType} · ${input.ageLimit} · ${input.driverLimit} · ${input.career} · ${input.discountGrade}`,
      basicTables,
      infiniteTables,
      jasoTables,
    };
  } catch (error) {
    console.error("Rate lookup error:", error);
    return null;
  }
}
