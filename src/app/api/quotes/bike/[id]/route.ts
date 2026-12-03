import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "잘못된 ID입니다." }, { status: 400 });
    }
    const body = await request.json();
    const updated = await prisma.bikeQuote.update({
      where: { id: numericId },
      data: {
        ...(body.status ? { status: String(body.status) } : {}),
        ...(body.adminNote !== undefined ? { adminNote: String(body.adminNote) } : {}),
      },
    });
    return NextResponse.json({ quote: updated });
  } catch (error) {
    console.error("PATCH /api/quotes/bike/[id] error:", error);
    return NextResponse.json({ error: "수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    await prisma.bikeQuote.delete({ where: { id: numericId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/quotes/bike/[id] error:", error);
    return NextResponse.json({ error: "삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}

