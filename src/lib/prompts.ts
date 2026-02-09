import { GitHubActivity, Platform } from "@/types";

function formatActivitySummary(activity: GitHubActivity): string {
  const topRepos = activity.topRepositories
    .slice(0, 3)
    .map(
      (r) =>
        `- ${r.name} (${r.language ?? "기타"}): 커밋 ${r.commits}, PR ${r.pullRequests}`
    )
    .join("\n");

  const recentCommitMessages = activity.recentCommits
    .slice(0, 5)
    .map((c) => `- ${c.message}`)
    .join("\n");

  const recentPRTitles = activity.recentPullRequests
    .slice(0, 3)
    .map((pr) => `- ${pr.title} (${pr.state})`)
    .join("\n");

  return `
GitHub 사용자: ${activity.username}
기간: 최근 30일

활동 요약:
- 총 커밋: ${activity.totalCommits}건
- 총 PR: ${activity.totalPullRequests}건
- 총 이슈: ${activity.totalIssues}건
- 총 리뷰: ${activity.totalReviews}건

주요 리포지토리:
${topRepos || "- 없음"}

최근 커밋 메시지:
${recentCommitMessages || "- 없음"}

최근 PR:
${recentPRTitles || "- 없음"}
`.trim();
}

export function getLinkedInPrompt(activity: GitHubActivity): string {
  const summary = formatActivitySummary(activity);
  return `당신은 개발자의 LinkedIn 개인 브랜딩 전문가입니다.

아래 GitHub 활동 데이터를 바탕으로 LinkedIn 포스트를 작성해주세요.

${summary}

요구사항:
- 300자 이상 1,300자 이하
- 전문적이고 진정성 있는 톤
- 개발자로서의 성장과 학습을 강조
- 구체적인 기술적 성과를 언급
- 관련 해시태그 3-5개 포함 (예: #개발자 #오픈소스 #프로그래밍)
- 이모지를 적절히 활용
- 한국어로 작성

포스트 내용만 출력해주세요.`;
}

export function getTwitterPrompt(activity: GitHubActivity): string {
  const summary = formatActivitySummary(activity);
  return `당신은 개발자의 X(Twitter) 콘텐츠 전문가입니다.

아래 GitHub 활동 데이터를 바탕으로 X(Twitter) 트윗을 작성해주세요.

${summary}

요구사항:
- 280자 이하 (반드시 준수)
- 간결하고 임팩트 있는 톤
- 개발 활동의 핵심 하이라이트 1가지에 집중
- 관련 해시태그 2-3개 포함
- 한국어로 작성

트윗 내용만 출력해주세요.`;
}

export function getBlogPrompt(activity: GitHubActivity): string {
  const summary = formatActivitySummary(activity);
  return `당신은 기술 블로그 작성 전문가입니다.

아래 GitHub 활동 데이터를 바탕으로 기술 블로그 포스트 초안을 작성해주세요.

${summary}

요구사항:
- 500자 이상 2,000자 이하
- 제목 / 본문 / 결론 구조
- 교육적이고 통찰력 있는 톤
- 구체적인 기술적 내용과 학습 포인트 포함
- 독자에게 유용한 팁이나 인사이트 제공
- 한국어로 작성

마크다운 형식으로 작성해주세요 (제목은 ## 사용).`;
}

export function getPromptByPlatform(
  platform: Platform,
  activity: GitHubActivity
): string {
  switch (platform) {
    case "linkedin":
      return getLinkedInPrompt(activity);
    case "twitter":
      return getTwitterPrompt(activity);
    case "blog":
      return getBlogPrompt(activity);
  }
}
