import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated, verifyPassword } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) {
      return NextResponse.json({ error: "잘못된 게시글 ID입니다." }, { status: 400 });
    }

    const post = await prisma.post.findUnique({ where: { id: numericId } });
    if (!post) {
      return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    }

    return NextResponse.json({
      post: {
        ...post,
        passwordHash: undefined,
      },
    });
  } catch (error) {
    console.error("GET /api/posts/[id] error:", error);
    return NextResponse.json({ error: "조회 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "관리자만 수정 및 답변을 등록할 수 있습니다." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    const body = await request.json();

    const data: Record<string, unknown> = {};
    if (body.title !== undefined) data.title = String(body.title).trim().slice(0, 200);
    if (body.content !== undefined) data.content = String(body.content).trim().slice(0, 10000);
    if (body.answer !== undefined) {
      const answerText = String(body.answer).trim();
      data.answer = answerText || null;
      data.answeredAt = answerText ? new Date() : null;
    }

    const updated = await prisma.post.update({
      where: { id: numericId },
      data,
    });

    return NextResponse.json({
      success: true,
      post: { ...updated, passwordHash: undefined },
    });
  } catch (error) {
    console.error("PATCH /api/posts/[id] error:", error);
    return NextResponse.json({ error: "수정 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    const post = await prisma.post.findUnique({ where: { id: numericId } });
    if (!post) {
      return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
    }

    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      let password = "";
      try {
        const body = await request.json();
        password = String(body.password || "");
      } catch {
        // no body
      }
      if (!post.passwordHash || !password || !verifyPassword(password, post.passwordHash)) {
        return NextResponse.json({ error: "비밀번호가 일치하지 않거나 삭제 권한이 없습니다." }, { status: 403 });
      }
    }

    await prisma.post.delete({ where: { id: numericId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json({ error: "삭제 중 오류가 발생했습니다." }, { status: 500 });
  }
}

