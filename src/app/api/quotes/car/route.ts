import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendCarQuoteEmail } from "@/lib/mailer";
import { resolveQuoteStatus } from "@/lib/constants";

const MAX_QUOTES_RETAINED = 10;

async function pruneOldCarQuotes() {
  const latest = await prisma.carQuote.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_QUOTES_RETAINED,
    select: { id: true },
  });
  const keepIds = latest.map((item) => item.id);
  if (keepIds.length > 0) {
    await prisma.carQuote.deleteMany({
      where: { id: { notIn: keepIds } },
    });
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }
  try {
    const quotes = await prisma.carQuote.findMany({
      orderBy: { createdAt: "desc" },
      take: MAX_QUOTES_RETAINED,
    });
    return NextResponse.json({
      quotes: quotes.map((q) => ({
        ...q,
        status: resolveQuoteStatus(q.status, q.createdAt),
      })),
    });
  } catch (error) {
    console.error("GET /api/quotes/car error:", error);
    return NextResponse.json({ error: "조회 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName,
      phone,
      birthDate,
      carModel,
      carNumber,
      expiryDate,
      memo,
      privacyAgreed,
    } = body;

    if (!customerName?.trim() || !phone?.trim() || !birthDate?.trim()) {
      return NextResponse.json(
        { error: "고객명, 휴대폰 번호, 생년월일은 필수 입력 항목입니다." },
        { status: 400 }
      );
    }

    if (!privacyAgreed) {
      return NextResponse.json(
        { error: "개인정보 수집 및 이용에 동의해 주세요." },
        { status: 400 }
      );
    }

    const created = await prisma.carQuote.create({
      data: {
        customerName: String(customerName).trim().slice(0, 40),
        phone: String(phone).trim().slice(0, 30),
        birthDate: String(birthDate).trim().slice(0, 20),
        carModel: carModel ? String(carModel).trim().slice(0, 80) : null,
        carNumber: carNumber ? String(carNumber).trim().slice(0, 30) : null,
        expiryDate: expiryDate ? String(expiryDate).trim().slice(0, 30) : null,
        memo: memo ? String(memo).trim().slice(0, 1000) : null,
        status: "견적요청",
      },
    });

    // 개인정보 보호: 최신 10건만 유지하고 이전 데이터는 DB에서 영구 삭제
    await pruneOldCarQuotes();

    // 5990524@naver.com 으로 자동차보험 상담신청 알림 이메일 발송
    const mailSent = await sendCarQuoteEmail({
      id: created.id,
      customerName: created.customerName,
      phone: created.phone,
      birthDate: created.birthDate,
      carModel: created.carModel,
      carNumber: created.carNumber,
      expiryDate: created.expiryDate,
      memo: created.memo,
    });

    return NextResponse.json({ success: true, id: created.id, mailSent }, { status: 201 });
  } catch (error) {
    console.error("POST /api/quotes/car error:", error);
    return NextResponse.json({ error: "자동차보험 견적 신청 중 오류가 발생했습니다." }, { status: 500 });
  }
}

