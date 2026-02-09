export type Platform = "linkedin" | "twitter" | "blog";

export const PLATFORM_LABELS: Record<Platform, string> = {
  linkedin: "LinkedIn",
  twitter: "X (Twitter)",
  blog: "Blog",
};

export interface CommitSummary {
  repo: string;
  message: string;
  date: string;
  additions: number;
  deletions: number;
}

export interface PullRequestSummary {
  repo: string;
  title: string;
  state: "open" | "closed" | "merged";
  date: string;
}

export interface IssueSummary {
  repo: string;
  title: string;
  state: "open" | "closed";
  date: string;
}

export interface ReviewSummary {
  repo: string;
  prTitle: string;
  state: "approved" | "changes_requested" | "commented";
  date: string;
}

export interface RepositoryActivity {
  name: string;
  commits: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  language: string | null;
}

export interface GitHubActivity {
  username: string;
  avatarUrl: string;
  totalCommits: number;
  totalPullRequests: number;
  totalIssues: number;
  totalReviews: number;
  topRepositories: RepositoryActivity[];
  recentCommits: CommitSummary[];
  recentPullRequests: PullRequestSummary[];
  recentIssues: IssueSummary[];
  recentReviews: ReviewSummary[];
  periodStart: string;
  periodEnd: string;
}

export interface GeneratedContent {
  id: string;
  platform: Platform;
  content: string;
  createdAt: string;
  updatedAt: string;
  characterCount: number;
  isEdited: boolean;
}

export interface GenerateContentRequest {
  activity: GitHubActivity;
}

export interface GenerateContentResponse {
  contents: GeneratedContent[];
}

export interface GitHubActivityResponse {
  activity: GitHubActivity;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
}

declare module "next-auth" {
  interface Session {
    accessToken: string;
    user: {
      id: string;
      name: string;
      email: string;
      image: string;
    };
  }
}
