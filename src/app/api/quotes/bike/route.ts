import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  maskCustomerName,
  extractBirthYearLabel,
  extractCcShortLabel,
} from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isAdminQuery = searchParams.get("admin") === "true";

    if (isAdminQuery) {
      const authed = await isAdminAuthenticated();
      if (!authed) {
        return NextResponse.json({ error: "관리자 인증이 필요합니다." }, { status: 401 });
      }
      const quotes = await prisma.bikeQuote.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return NextResponse.json({ quotes });
    }

    const recent = await prisma.bikeQuote.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
    });

    const publicList = recent.map((q) => ({
      id: q.id,
      maskedName: maskCustomerName(q.customerName),
      birthYear: extractBirthYearLabel(q.birthDate),
      ageLimit: q.ageLimit,
      displacementShort: extractCcShortLabel(q.displacement),
      usageType: q.usageType,
      summary: `${maskCustomerName(q.customerName)} ${extractBirthYearLabel(q.birthDate)} ${q.ageLimit} ${extractCcShortLabel(q.displacement)} ${q.usageType === "가정용" ? "책임보험" : q.usageType}`,
      status: q.status,
      createdAt: q.createdAt,
    }));

    return NextResponse.json({ quotes: publicList });
  } catch (error) {
    console.error("GET /api/quotes/bike error:", error);
    return NextResponse.json({ error: "목록 조회 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName,
      phone,
      birthDate,
      displacement,
      usageType,
      discountGrade,
      career,
      violation,
      ageLimit,
      driverLimit,
      propertyDamage,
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

    const created = await prisma.bikeQuote.create({
      data: {
        customerName: String(customerName).trim().slice(0, 40),
        phone: String(phone).trim().slice(0, 30),
        birthDate: String(birthDate).trim().slice(0, 20),
        displacement: String(displacement || "소형A / 50cc 미만"),
        usageType: String(usageType || "가정용"),
        discountGrade: String(discountGrade || "11Z(신규)"),
        career: String(career || "1년미만"),
        violation: String(violation || "기본"),
        ageLimit: String(ageLimit || "전연령"),
        driverLimit: String(driverLimit || "누구나"),
        propertyDamage: String(propertyDamage || "50만원"),
        memo: memo ? String(memo).trim().slice(0, 1000) : null,
        status: "견적요청",
      },
    });

    return NextResponse.json(
      {
        success: true,
        quote: {
          id: created.id,
          maskedName: maskCustomerName(created.customerName),
          birthYear: extractBirthYearLabel(created.birthDate),
          ageLimit: created.ageLimit,
          displacementShort: extractCcShortLabel(created.displacement),
          usageType: created.usageType,
          summary: `${maskCustomerName(created.customerName)} ${extractBirthYearLabel(created.birthDate)} ${created.ageLimit} ${extractCcShortLabel(created.displacement)} ${created.usageType === "가정용" ? "책임보험" : created.usageType}`,
          status: created.status,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/quotes/bike error:", error);
    return NextResponse.json({ error: "견적 신청 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}

