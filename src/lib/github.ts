import { Octokit } from "octokit";
import {
  GitHubActivity,
  CommitSummary,
  PullRequestSummary,
  IssueSummary,
  ReviewSummary,
  RepositoryActivity,
} from "@/types";
import { ACTIVITY_PERIOD_DAYS } from "@/constants";

export async function fetchGitHubActivity(
  accessToken: string
): Promise<GitHubActivity> {
  const octokit = new Octokit({ auth: accessToken });

  const { data: user } = await octokit.rest.users.getAuthenticated();
  const username = user.login;
  const avatarUrl = user.avatar_url;

  const since = new Date();
  since.setDate(since.getDate() - ACTIVITY_PERIOD_DAYS);
  const sinceISO = since.toISOString();

  const [commits, pullRequests, issues, reviews] = await Promise.all([
    getRecentCommits(octokit, username, sinceISO),
    getRecentPullRequests(octokit, username, sinceISO),
    getRecentIssues(octokit, username, sinceISO),
    getRecentReviews(octokit, username, sinceISO),
  ]);

  const repoMap = new Map<string, RepositoryActivity>();

  for (const commit of commits) {
    const repo = repoMap.get(commit.repo) ?? createEmptyRepo(commit.repo);
    repo.commits++;
    repoMap.set(commit.repo, repo);
  }
  for (const pr of pullRequests) {
    const repo = repoMap.get(pr.repo) ?? createEmptyRepo(pr.repo);
    repo.pullRequests++;
    repoMap.set(pr.repo, repo);
  }
  for (const issue of issues) {
    const repo = repoMap.get(issue.repo) ?? createEmptyRepo(issue.repo);
    repo.issues++;
    repoMap.set(issue.repo, repo);
  }
  for (const review of reviews) {
    const repo = repoMap.get(review.repo) ?? createEmptyRepo(review.repo);
    repo.reviews++;
    repoMap.set(review.repo, repo);
  }

  const topRepositories = Array.from(repoMap.values())
    .sort(
      (a, b) =>
        b.commits +
        b.pullRequests +
        b.issues +
        b.reviews -
        (a.commits + a.pullRequests + a.issues + a.reviews)
    )
    .slice(0, 5);

  // Fetch languages for top repos
  for (const repo of topRepositories) {
    try {
      const { data } = await octokit.rest.repos.get({
        owner: username,
        repo: repo.name.split("/")[1] ?? repo.name,
      });
      repo.language = data.language;
    } catch {
      repo.language = null;
    }
  }

  return {
    username,
    avatarUrl,
    totalCommits: commits.length,
    totalPullRequests: pullRequests.length,
    totalIssues: issues.length,
    totalReviews: reviews.length,
    topRepositories,
    recentCommits: commits.slice(0, 10),
    recentPullRequests: pullRequests.slice(0, 10),
    recentIssues: issues.slice(0, 10),
    recentReviews: reviews.slice(0, 10),
    periodStart: sinceISO,
    periodEnd: new Date().toISOString(),
  };
}

async function getRecentCommits(
  octokit: Octokit,
  username: string,
  since: string
): Promise<CommitSummary[]> {
  try {
    const { data: events } = await octokit.rest.activity.listPublicEventsForUser({
      username,
      per_page: 100,
    });

    const pushEvents = events.filter(
      (e) =>
        e.type === "PushEvent" &&
        new Date(e.created_at ?? "") >= new Date(since)
    );

    const commits: CommitSummary[] = [];
    for (const event of pushEvents) {
      const payload = event.payload as { commits?: Array<{ message: string }> };
      if (payload.commits) {
        for (const commit of payload.commits) {
          commits.push({
            repo: event.repo.name,
            message: commit.message,
            date: event.created_at ?? "",
            additions: 0,
            deletions: 0,
          });
        }
      }
    }
    return commits;
  } catch {
    return [];
  }
}

async function getRecentPullRequests(
  octokit: Octokit,
  username: string,
  since: string
): Promise<PullRequestSummary[]> {
  try {
    const { data } = await octokit.rest.search.issuesAndPullRequests({
      q: `author:${username} type:pr created:>=${since.split("T")[0]}`,
      sort: "created",
      order: "desc",
      per_page: 30,
    });

    return data.items.map((pr) => ({
      repo: pr.repository_url.split("/").slice(-2).join("/"),
      title: pr.title,
      state: pr.pull_request?.merged_at
        ? "merged"
        : (pr.state as "open" | "closed"),
      date: pr.created_at,
    }));
  } catch {
    return [];
  }
}

async function getRecentIssues(
  octokit: Octokit,
  username: string,
  since: string
): Promise<IssueSummary[]> {
  try {
    const { data } = await octokit.rest.search.issuesAndPullRequests({
      q: `author:${username} type:issue created:>=${since.split("T")[0]}`,
      sort: "created",
      order: "desc",
      per_page: 30,
    });

    return data.items.map((issue) => ({
      repo: issue.repository_url.split("/").slice(-2).join("/"),
      title: issue.title,
      state: issue.state as "open" | "closed",
      date: issue.created_at,
    }));
  } catch {
    return [];
  }
}

async function getRecentReviews(
  octokit: Octokit,
  username: string,
  since: string
): Promise<ReviewSummary[]> {
  try {
    const { data: events } = await octokit.rest.activity.listPublicEventsForUser({
      username,
      per_page: 100,
    });

    const reviewEvents = events.filter(
      (e) =>
        e.type === "PullRequestReviewEvent" &&
        new Date(e.created_at ?? "") >= new Date(since)
    );

    return reviewEvents.map((event) => {
      const payload = event.payload as {
        review?: { state: string };
        pull_request?: { title: string };
      };
      return {
        repo: event.repo.name,
        prTitle: payload.pull_request?.title ?? "",
        state: (payload.review?.state ?? "commented") as
          | "approved"
          | "changes_requested"
          | "commented",
        date: event.created_at ?? "",
      };
    });
  } catch {
    return [];
  }
}

function createEmptyRepo(name: string): RepositoryActivity {
  return {
    name,
    commits: 0,
    pullRequests: 0,
    issues: 0,
    reviews: 0,
    language: null,
  };
}
