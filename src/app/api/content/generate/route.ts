import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateAllPlatformContent } from "@/lib/openai";
import { GenerateContentRequest } from "@/types";

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as GenerateContentRequest;

    if (!body.activity) {
      return NextResponse.json(
        { error: "INVALID_REQUEST", message: "활동 데이터가 필요합니다." },
        { status: 400 }
      );
    }

    const contents = await generateAllPlatformContent(body.activity);

    return NextResponse.json({ contents });
  } catch (error) {
    console.error("Content generation error:", error);
    return NextResponse.json(
      {
        error: "OPENAI_API_ERROR",
        message: "콘텐츠 생성 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
