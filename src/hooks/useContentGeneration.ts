"use client";

import { useState, useCallback } from "react";
import { GitHubActivity, GeneratedContent, Platform } from "@/types";
import { toast } from "sonner";

interface UseContentGenerationReturn {
  contents: GeneratedContent[];
  isGenerating: boolean;
  error: string | null;
  generateContents: (activity: GitHubActivity) => Promise<void>;
  editContent: (id: string, newContent: string) => void;
  deleteContent: (id: string) => void;
  copyContent: (text: string) => Promise<void>;
  filterByPlatform: (platform: Platform | "all") => GeneratedContent[];
}

export function useContentGeneration(): UseContentGenerationReturn {
  const [contents, setContents] = useState<GeneratedContent[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateContents = useCallback(async (activity: GitHubActivity) => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/content/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? "콘텐츠 생성에 실패했습니다.");
      }

      const data = await response.json();
      setContents((prev) => [...data.contents, ...prev]);
      toast.success("콘텐츠가 성공적으로 생성되었습니다!");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "콘텐츠 생성에 실패했습니다.";
      setError(message);
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const editContent = useCallback((id: string, newContent: string) => {
    setContents((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              content: newContent,
              updatedAt: new Date().toISOString(),
              characterCount: newContent.length,
              isEdited: true,
            }
          : c
      )
    );
    toast.success("콘텐츠가 수정되었습니다.");
  }, []);

  const deleteContent = useCallback((id: string) => {
    setContents((prev) => prev.filter((c) => c.id !== id));
    toast.success("콘텐츠가 삭제되었습니다.");
  }, []);

  const copyContent = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("클립보드에 복사되었습니다!");
    } catch {
      toast.error("복사에 실패했습니다.");
    }
  }, []);

  const filterByPlatform = useCallback(
    (platform: Platform | "all") => {
      if (platform === "all") return contents;
      return contents.filter((c) => c.platform === platform);
    },
    [contents]
  );

  return {
    contents,
    isGenerating,
    error,
    generateContents,
    editContent,
    deleteContent,
    copyContent,
    filterByPlatform,
  };
}
