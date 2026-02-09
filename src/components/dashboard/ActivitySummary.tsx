"use client";

import { GitHubActivity } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GitCommit, GitPullRequest, CircleDot, Eye, RefreshCw } from "lucide-react";

interface ActivitySummaryProps {
  activity: GitHubActivity | null;
  isLoading: boolean;
  onRefresh: () => void;
}

export function ActivitySummary({
  activity,
  isLoading,
  onRefresh,
}: ActivitySummaryProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!activity) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-gray-500">
            아직 활동 데이터가 없습니다. 아래 버튼을 눌러 GitHub 활동을
            불러오세요.
          </p>
          <Button onClick={onRefresh} className="mt-4">
            <RefreshCw className="mr-2 h-4 w-4" />
            활동 데이터 불러오기
          </Button>
        </CardContent>
      </Card>
    );
  }

  const stats = [
    {
      label: "커밋",
      value: activity.totalCommits,
      icon: GitCommit,
      color: "text-blue-600",
    },
    {
      label: "PR",
      value: activity.totalPullRequests,
      icon: GitPullRequest,
      color: "text-purple-600",
    },
    {
      label: "이슈",
      value: activity.totalIssues,
      icon: CircleDot,
      color: "text-green-600",
    },
    {
      label: "리뷰",
      value: activity.totalReviews,
      icon: Eye,
      color: "text-orange-600",
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">
          최근 30일 활동 요약 — @{activity.username}
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center rounded-lg border p-4"
            >
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
              <span className="mt-2 text-2xl font-bold">{stat.value}</span>
              <span className="text-sm text-gray-500">{stat.label}</span>
            </div>
          ))}
        </div>

        {activity.topRepositories.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-gray-700">
              주요 리포지토리
            </h4>
            <div className="flex flex-wrap gap-2">
              {activity.topRepositories.map((repo) => (
                <Badge key={repo.name} variant="secondary">
                  {repo.name.split("/").pop()}
                  {repo.language && (
                    <span className="ml-1 text-xs text-gray-400">
                      ({repo.language})
                    </span>
                  )}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
