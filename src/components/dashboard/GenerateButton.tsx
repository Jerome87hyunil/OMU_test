"use client";

import { GitHubActivity } from "@/types";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { MIN_COMMITS_FOR_GENERATION } from "@/constants";

interface GenerateButtonProps {
  activity: GitHubActivity | null;
  onGenerate: (activity: GitHubActivity) => Promise<void>;
  isGenerating: boolean;
}

export function GenerateButton({
  activity,
  onGenerate,
  isGenerating,
}: GenerateButtonProps) {
  const isDisabled =
    !activity ||
    isGenerating ||
    activity.totalCommits < MIN_COMMITS_FOR_GENERATION;

  const handleClick = () => {
    if (activity) {
      onGenerate(activity);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        size="lg"
        onClick={handleClick}
        disabled={isDisabled}
        className="w-full sm:w-auto"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            콘텐츠 생성 중...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            AI 콘텐츠 생성
          </>
        )}
      </Button>
      {activity &&
        activity.totalCommits < MIN_COMMITS_FOR_GENERATION && (
          <p className="text-sm text-amber-600">
            콘텐츠 생성을 위한 활동 데이터가 부족합니다. 최소{" "}
            {MIN_COMMITS_FOR_GENERATION}건 이상의 커밋이 필요합니다.
          </p>
        )}
    </div>
  );
}
