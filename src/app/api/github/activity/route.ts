import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { fetchGitHubActivity } from "@/lib/github";

export async function POST() {
  try {
    const session = await auth();

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const activity = await fetchGitHubActivity(session.accessToken);

    return NextResponse.json({ activity });
  } catch (error) {
    console.error("GitHub activity fetch error:", error);
    return NextResponse.json(
      {
        error: "GITHUB_API_ERROR",
        message: "GitHub 데이터를 가져오는 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
