import { LoginButton } from "@/components/auth/LoginButton";
import { APP_NAME, APP_DESCRIPTION } from "@/constants";
import { Github, Sparkles, Copy } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          {APP_NAME.split(" ").slice(0, 2).join(" ")}
          <br />
          <span className="text-primary">Marketing Dashboard</span>
        </h1>
        <p className="mt-4 text-lg text-gray-600">{APP_DESCRIPTION}</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border p-4 text-center">
            <Github className="mx-auto h-8 w-8 text-gray-700" />
            <h3 className="mt-2 font-semibold">GitHub 연동</h3>
            <p className="mt-1 text-sm text-gray-500">
              활동 데이터를 자동으로 수집
            </p>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-purple-600" />
            <h3 className="mt-2 font-semibold">AI 콘텐츠 생성</h3>
            <p className="mt-1 text-sm text-gray-500">
              OpenAI로 플랫폼별 콘텐츠 생성
            </p>
          </div>
          <div className="rounded-lg border p-4 text-center">
            <Copy className="mx-auto h-8 w-8 text-green-600" />
            <h3 className="mt-2 font-semibold">복사 & 게시</h3>
            <p className="mt-1 text-sm text-gray-500">
              LinkedIn, X, 블로그에 바로 사용
            </p>
          </div>
        </div>

        <div className="mt-10">
          <LoginButton size="lg" />
        </div>
      </div>
    </div>
  );
}
