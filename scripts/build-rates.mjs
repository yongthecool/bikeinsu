/**
 * tayo.csv (106MB) -> public/rates/*.json 초경량 파티션 변환 스크립트
 * 불필요한 컬럼, 깨진 행(#REF!, 0원), 중복 연령(19세/20세)을 제거하여
 * 파일당 ~20KB 수준의 초고속 브라우저 조회용 JSON으로 최적화합니다.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const CSV_PATH =
  process.argv[2] || "C:\\Users\\JANG\\Desktop\\bikeinsu사이트 리뉴얼\\db\\tayo.csv";
const OUT_DIR = path.resolve(process.argv[3] || "public/rates");

const INSURER_INDEX = { 현대: 0, 동부: 1, 메리츠: 2, KB: 3, 삼성: 4 };
const VALID_USAGE = { 가정: "home", 비유상: "biz", 유상: "paid" };
const VALID_CC = new Set(["50", "100", "250", "251"]);
const VALID_DRIVER = { ANY: "any", FAMILY: "fam", JUST: "just" };
const VALID_PROP = new Set(["50", "200"]);
const VALID_AGE = new Set(["23", "26", "30", "35", "43", "48", "55", "56"]);
const VALID_AGE_LIMIT = new Set([
  "전연령",
  "21세",
  "24세",
  "26세",
  "30세",
  "35세",
  "43세",
  "48세",
]);
const VALID_CAREER = new Set(["1년미만", "2년미만", "3년미만", "3년이상"]);

// 가격 12개 인덱스:
// [9..12]  책임+대물(2천,3천,5천,1억)
// [14..17] 책임+대물(2천,3천,5천,1억)+대인무한
// [19..22] 책임+대물(2천,3천,5천,1억)+대인무한+자손
const PRICE_IDXS = [9, 10, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22];

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error("CSV 파일을 찾을 수 없습니다:", CSV_PATH);
    process.exit(1);
  }

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // partitions: Map<fileName, Map<lookupKey, Array<[insurerCode, ...12prices]>>>
  const partitions = new Map();
  let totalLines = 0;
  let keptLines = 0;

  const rl = readline.createInterface({
    input: fs.createReadStream(CSV_PATH, "utf8"),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (!line.trim()) continue;
    totalLines++;

    const parts = line.split(";").map((s) => s.replace(/^"|"$/g, "").trim());
    const prop = parts[1];
    const age = parts[2];
    const usage = parts[3];
    const cc = parts[4];
    const ageLimit = parts[5];
    const career = parts[6];
    const grade = (parts[7] || "").toLowerCase();
    const insurer = parts[23];
    const driver = parts[25];

    if (INSURER_INDEX[insurer] === undefined) continue;
    if (!VALID_USAGE[usage]) continue;
    if (!VALID_CC.has(cc)) continue;
    if (!VALID_DRIVER[driver]) continue;
    if (!VALID_PROP.has(prop)) continue;
    if (!VALID_AGE.has(age)) continue;
    if (!VALID_AGE_LIMIT.has(ageLimit)) continue;
    if (!VALID_CAREER.has(career)) continue;
    if (!/^1[1-9]z$/.test(grade)) continue;

    const prices = PRICE_IDXS.map((i) => Math.round(Number(parts[i]) || 0));
    if (prices[0] <= 0) continue;

    keptLines++;
    const fileKey = `${VALID_USAGE[usage]}_${cc}_${VALID_DRIVER[driver]}_${prop}_${age}`;
    const lookupKey = `${ageLimit}|${career}|${grade}`;

    if (!partitions.has(fileKey)) {
      partitions.set(fileKey, new Map());
    }
    const table = partitions.get(fileKey);
    if (!table.has(lookupKey)) {
      table.set(lookupKey, new Map());
    }
    // [insurerIndex(0~4), ...12prices] 형태로 저장 (일반고객은 A~D사 익명, 관리자는 실명 표시)
    table.get(lookupKey).set(insurer, [INSURER_INDEX[insurer], ...prices]);
  }

  let totalBytes = 0;
  let maxFileBytes = 0;

  for (const [fileKey, table] of partitions) {
    const obj = {};
    for (const [lookupKey, insurerMap] of table) {
      // 보험사 실제 이름은 JSON에 저장하지 않고 숫자 배열만 저장 (부정사용 방지 + 용량 최소화!)
      obj[lookupKey] = Array.from(insurerMap.values());
    }
    const jsonStr = JSON.stringify(obj);
    const outPath = path.join(OUT_DIR, `${fileKey}.json`);
    fs.writeFileSync(outPath, jsonStr, "utf8");
    const size = Buffer.byteLength(jsonStr, "utf8");
    totalBytes += size;
    if (size > maxFileBytes) maxFileBytes = size;
  }

  console.log(`원본 행: ${totalLines.toLocaleString()}건`);
  console.log(`유효 변환 행: ${keptLines.toLocaleString()}건`);
  console.log(`생성된 파티션 파일 수: ${partitions.size}개`);
  console.log(`전체 용량: ${(totalBytes / 1024 / 1024).toFixed(2)} MB (원본 106.14 MB 대비 ${Math.round((1 - totalBytes / (106.14 * 1024 * 1024)) * 100)}% 절감)`);
  console.log(`최대 단일 파일 크기: ${(maxFileBytes / 1024).toFixed(1)} KB`);
}

main();

