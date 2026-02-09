import { Platform } from "@/types";

export const PLATFORM_CONFIG: Record<
  Platform,
  { label: string; color: string; bgColor: string; maxLength: number }
> = {
  linkedin: {
    label: "LinkedIn",
    color: "text-blue-700",
    bgColor: "bg-blue-100",
    maxLength: 1300,
  },
  twitter: {
    label: "X (Twitter)",
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    maxLength: 280,
  },
  blog: {
    label: "Blog",
    color: "text-green-700",
    bgColor: "bg-green-100",
    maxLength: 5000,
  },
};

export const MIN_COMMITS_FOR_GENERATION = 5;
export const ACTIVITY_PERIOD_DAYS = 30;
export const APP_NAME = "GitHub Activity Marketing Dashboard";
export const APP_DESCRIPTION =
  "GitHub 활동 데이터를 AI로 분석하여 LinkedIn, X, 블로그용 콘텐츠를 자동 생성합니다.";
