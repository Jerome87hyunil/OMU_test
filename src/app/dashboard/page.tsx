"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useGitHubActivity } from "@/hooks/useGitHubActivity";
import { useContentGeneration } from "@/hooks/useContentGeneration";
import { ActivitySummary } from "@/components/dashboard/ActivitySummary";
import { GenerateButton } from "@/components/dashboard/GenerateButton";
import { ContentList } from "@/components/dashboard/ContentList";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { activity, isLoading, fetchActivity } = useGitHubActivity();
  const {
    contents,
    isGenerating,
    generateContents,
    editContent,
    deleteContent,
    copyContent,
  } = useContentGeneration();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.accessToken && !activity && !isLoading) {
      fetchActivity();
    }
  }, [session, activity, isLoading, fetchActivity]);

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">로딩 중...</p>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <p className="mt-1 text-sm text-gray-500">
          GitHub 활동을 분석하고 마케팅 콘텐츠를 생성하세요
        </p>
      </div>

      <ActivitySummary
        activity={activity}
        isLoading={isLoading}
        onRefresh={fetchActivity}
      />

      <GenerateButton
        activity={activity}
        onGenerate={generateContents}
        isGenerating={isGenerating}
      />

      <ContentList
        contents={contents}
        onEdit={editContent}
        onCopy={copyContent}
        onDelete={deleteContent}
      />
    </div>
  );
}
