"use client";

import { useState, useCallback } from "react";
import { GitHubActivity } from "@/types";

interface UseGitHubActivityReturn {
  activity: GitHubActivity | null;
  isLoading: boolean;
  error: string | null;
  fetchActivity: () => Promise<void>;
}

export function useGitHubActivity(): UseGitHubActivityReturn {
  const [activity, setActivity] = useState<GitHubActivity | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchActivity = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/github/activity", {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "활동 데이터를 가져오는데 실패했습니다.");
      }

      const data = await response.json();
      setActivity(data.activity);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "활동 데이터를 가져오는데 실패했습니다.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { activity, isLoading, error, fetchActivity };
}
