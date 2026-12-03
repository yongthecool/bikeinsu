import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
  }
  try {
    const quotes = await prisma.carQuote.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ quotes });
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

    return NextResponse.json({ success: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/quotes/car error:", error);
    return NextResponse.json({ error: "자동차보험 견적 신청 중 오류가 발생했습니다." }, { status: 500 });
  }
}

