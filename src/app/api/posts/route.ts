import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, isAdminAuthenticated } from "@/lib/auth";
import { signSpamChallenge } from "@/app/api/spam-challenge/route";

const VALID_BOARDS = ["NOTICE", "QNA", "INFO"] as const;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const boardType = (searchParams.get("boardType") || "NOTICE").toUpperCase();
    const q = searchParams.get("q")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "15")));

    if (!VALID_BOARDS.includes(boardType as (typeof VALID_BOARDS)[number])) {
      return NextResponse.json({ error: "올바르지 않은 게시판 유형입니다." }, { status: 400 });
    }

    const where = {
      boardType,
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { content: { contains: q } },
              { authorName: { contains: q } },
            ],
          }
        : {}),
    };

    const [total, posts] = await Promise.all([
      prisma.post.count({ where }),
      prisma.post.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          boardType: true,
          title: true,
          authorName: true,
          isSecret: true,
          views: true,
          answer: true,
          answeredAt: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      posts: posts.map((p) => ({
        ...p,
        hasAnswer: Boolean(p.answer),
        answer: undefined,
      })),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json({ error: "게시글 조회 중 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const boardType = String(body.boardType || "").toUpperCase();

    if (!VALID_BOARDS.includes(boardType as (typeof VALID_BOARDS)[number])) {
      return NextResponse.json({ error: "올바르지 않은 게시판 유형입니다." }, { status: 400 });
    }

    const isAdmin = await isAdminAuthenticated();

    // 공지사항과 오토바이보험정보는 관리자만 작성 가능
    if ((boardType === "NOTICE" || boardType === "INFO") && !isAdmin) {
      return NextResponse.json(
        { error: "관리자만 글을 작성할 수 있는 게시판입니다." },
        { status: 403 }
      );
    }

    // Q&A 일반 사용자 작성 시 스팸방지 검증
    if (boardType === "QNA" && !isAdmin) {
      // 허니팟 필드 검증
      if (body.website && String(body.website).trim() !== "") {
        return NextResponse.json({ error: "스팸으로 감지되었습니다." }, { status: 400 });
      }
      const a = Number(body.spamA);
      const b = Number(body.spamB);
      const ts = Number(body.spamTs);
      const token = String(body.spamToken || "");
      const userAnswer = Number(body.spamAnswer);

      const expectedToken = signSpamChallenge(a, b, ts);
      const isExpired = !ts || Date.now() - ts > 1000 * 60 * 30; // 30분

      if (token !== expectedToken || isExpired || userAnswer !== a + b) {
        return NextResponse.json(
          { error: "스팸방지 계산 정답이 올바르지 않습니다. 다시 확인해 주세요." },
          { status: 400 }
        );
      }
    }

    const title = String(body.title || "").trim();
    const content = String(body.content || "").trim();
    const authorName = String(body.authorName || (isAdmin ? "관리자" : "")).trim();

    if (!title || !content || !authorName) {
      return NextResponse.json(
        { error: "제목, 내용, 작성자명을 모두 입력해 주세요." },
        { status: 400 }
      );
    }

    const passwordHash =
      body.password && String(body.password).trim()
        ? hashPassword(String(body.password).trim())
        : null;

    const created = await prisma.post.create({
      data: {
        boardType,
        title: title.slice(0, 200),
        content: content.slice(0, 10000),
        authorName: authorName.slice(0, 30),
        passwordHash,
        isSecret: Boolean(body.isSecret),
      },
    });

    return NextResponse.json({ success: true, post: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json({ error: "게시글 등록 중 오류가 발생했습니다." }, { status: 500 });
  }
}

