# TECH_SPEC: GitHub Activity Marketing Dashboard

> PRD 참조: 사용자 제공 PRD 요약 (MVP 3개 기능)
> 작성일: 2026-02-09

---

## 1. 기술 스택

### 1.1 프론트엔드

| 구분 | 기술 | 버전 | 선정 근거 |
|------|------|------|----------|
| Framework | Next.js | 15+ | App Router, RSC, API Routes 통합, 최신 React 기능 활용 |
| Language | TypeScript | 5.5+ | 타입 안전성, 자동완성, 리팩터링 용이 |
| Styling | Tailwind CSS | 3.4+ | 유틸리티 기반, 빠른 프로토타이핑, Next.js 공식 지원 |
| UI Components | shadcn/ui | latest | 커스터마이즈 가능, 접근성 준수, Radix UI 기반 |
| State | React hooks (useState, useReducer) | - | 경량, 추가 의존성 없음, RSC 호환 |

### 1.2 백엔드

| 구분 | 기술 | 버전 | 선정 근거 |
|------|------|------|----------|
| API Routes | Next.js Route Handlers | 15+ | 풀스택 통합, 별도 서버 불필요 |
| Authentication | NextAuth.js (Auth.js) | v5 (beta) | GitHub OAuth 네이티브 지원, Next.js 15 호환 |
| GitHub Client | Octokit | 4.0+ | GitHub 공식 REST API 클라이언트 |
| AI Client | OpenAI SDK | 4.0+ | 공식 TypeScript SDK, 스트리밍 지원 |

### 1.3 외부 API

| API | 용도 | 인증 방식 |
|-----|------|----------|
| GitHub REST API | 활동 데이터 수집 (커밋, PR, 이슈, 리뷰) | OAuth Access Token |
| OpenAI API | 콘텐츠 생성 (gpt-4o-mini) | API Key |

### 1.4 개발 도구

| 구분 | 기술 | 용도 |
|------|------|------|
| Linter | ESLint | 코드 품질 |
| Formatter | Prettier | 코드 스타일 통일 |
| Package Manager | pnpm | 빠른 설치, 디스크 효율 |

---

## 2. 프로젝트 구조

### 2.1 디렉토리 구조

```
src/
├── app/
│   ├── layout.tsx                    # 루트 레이아웃 (폰트, 메타데이터, Providers)
│   ├── page.tsx                      # 랜딩 페이지 (/ 경로)
│   ├── globals.css                   # 글로벌 스타일 (Tailwind directives)
│   ├── dashboard/
│   │   └── page.tsx                  # 대시보드 페이지 (/dashboard)
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts          # NextAuth 인증 핸들러
│       ├── github/
│       │   └── activity/
│       │       └── route.ts          # GitHub 활동 데이터 수집 API
│       └── content/
│           └── generate/
│               └── route.ts          # AI 콘텐츠 생성 API
├── components/
│   ├── auth/
│   │   └── LoginButton.tsx           # GitHub 로그인/로그아웃 버튼
│   ├── dashboard/
│   │   ├── ActivitySummary.tsx       # GitHub 활동 요약 카드
│   │   ├── ContentCard.tsx           # 생성된 콘텐츠 카드 (단일)
│   │   ├── ContentList.tsx           # 콘텐츠 카드 목록 + 필터
│   │   ├── ContentEditor.tsx         # 콘텐츠 편집 모달
│   │   └── GenerateButton.tsx        # 콘텐츠 생성 트리거 버튼
│   ├── layout/
│   │   ├── Header.tsx                # 상단 네비게이션 바
│   │   └── Footer.tsx                # 하단 푸터
│   └── ui/                           # shadcn/ui 컴포넌트 (자동 생성)
│       ├── button.tsx
│       ├── card.tsx
│       ├── badge.tsx
│       ├── tabs.tsx
│       ├── dialog.tsx
│       ├── textarea.tsx
│       ├── skeleton.tsx
│       └── toast.tsx (sonner)
├── hooks/
│   ├── useGitHubActivity.ts          # GitHub 활동 데이터 fetch 훅
│   └── useContentGeneration.ts       # 콘텐츠 생성/관리 훅
├── types/
│   └── index.ts                      # 전역 타입 정의
├── lib/
│   ├── auth.ts                       # NextAuth 설정
│   ├── github.ts                     # GitHub API 유틸리티 (Octokit)
│   ├── openai.ts                     # OpenAI API 유틸리티
│   ├── prompts.ts                    # AI 프롬프트 템플릿
│   └── utils.ts                      # 공통 유틸리티 (cn 함수 등)
├── constants/
│   └── index.ts                      # 상수 정의 (플랫폼 목록, 기본값 등)
└── providers/
    └── AuthProvider.tsx              # NextAuth SessionProvider 래퍼
```

### 2.2 환경변수 (.env.local)

```
GITHUB_CLIENT_ID=               # GitHub OAuth App Client ID
GITHUB_CLIENT_SECRET=           # GitHub OAuth App Client Secret
NEXTAUTH_SECRET=                # NextAuth 암호화 키
NEXTAUTH_URL=http://localhost:3000
OPENAI_API_KEY=                 # OpenAI API Key
```

---

## 3. 핵심 컴포넌트 설계

### Contract 1: GitHub 계정 연동 및 활동 데이터 수집

> PRD 매핑: 기능 1 - "개발자로서 GitHub 계정을 연동하여 내 개발 활동을 자동으로 수집하고 싶다"

#### 3.1.1 인증 설정

**파일**: `src/lib/auth.ts`

```typescript
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "read:user repo",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
});
```

**파일**: `src/app/api/auth/[...nextauth]/route.ts`

```typescript
import { handlers } from "@/lib/auth";
export const { GET, POST } = handlers;
```

**파일**: `src/providers/AuthProvider.tsx`

```typescript
"use client";
import { SessionProvider } from "next-auth/react";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

#### 3.1.2 GitHub 활동 데이터 수집

**파일**: `src/lib/github.ts`

```typescript
import { Octokit } from "octokit";

export async function fetchGitHubActivity(
  accessToken: string
): Promise<GitHubActivity> {
  // Octokit 인스턴스 생성
  // 최근 30일 활동 수집
  // 커밋, PR, 이슈, 리뷰 데이터 집계
}

export async function getRecentCommits(
  octokit: Octokit,
  username: string,
  since: string
): Promise<CommitSummary[]> { ... }

export async function getRecentPullRequests(
  octokit: Octokit,
  username: string,
  since: string
): Promise<PullRequestSummary[]> { ... }

export async function getRecentIssues(
  octokit: Octokit,
  username: string,
  since: string
): Promise<IssueSummary[]> { ... }

export async function getRecentReviews(
  octokit: Octokit,
  username: string,
  since: string
): Promise<ReviewSummary[]> { ... }
```

**파일**: `src/app/api/github/activity/route.ts`

```typescript
import { auth } from "@/lib/auth";
import { fetchGitHubActivity } from "@/lib/github";

export async function POST(request: Request): Promise<Response> {
  // 1. 세션 확인 (인증 검증)
  // 2. accessToken으로 GitHub API 호출
  // 3. 최근 30일 활동 데이터 집계
  // 4. GitHubActivity 객체 반환
}
```

#### 3.1.3 로그인 버튼 컴포넌트

**파일**: `src/components/auth/LoginButton.tsx`

```typescript
"use client";

interface LoginButtonProps {
  className?: string;
}

export function LoginButton({ className }: LoginButtonProps) {
  // useSession으로 로그인 상태 확인
  // 로그인 시: signIn("github") 호출
  // 로그아웃 시: signOut() 호출
  // shadcn/ui Button 사용
}
```

#### 3.1.4 활동 요약 컴포넌트

**파일**: `src/components/dashboard/ActivitySummary.tsx`

```typescript
"use client";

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
  // shadcn/ui Card로 활동 요약 표시
  // 총 커밋 수, PR 수, 이슈 수, 리뷰 수
  // 주요 활동 리포지토리 Top 3
  // 가장 활발한 요일/시간대
  // 로딩 시 shadcn/ui Skeleton 표시
}
```

**shadcn/ui 사용 컴포넌트**: Card, CardHeader, CardTitle, CardContent, Badge, Skeleton, Button

**수용 기준 매핑**:

| PRD 수용 기준 | 구현 방법 |
|--------------|----------|
| GitHub OAuth로 로그인 가능 | NextAuth.js v5 + GitHub Provider, `signIn("github")` |
| 로그인 후 GitHub 프로필 정보 표시 | `useSession()` 훅으로 세션 데이터 접근, Header에 아바타/이름 표시 |
| 최근 30일 활동 데이터 수집 | Octokit으로 events/commits/PRs/issues API 호출, `since` 파라미터 30일 전 |
| 커밋, PR, 이슈, 리뷰 데이터 집계 | `fetchGitHubActivity()` 함수에서 4종 API 병렬 호출 후 집계 |
| 활동 데이터 새로고침 가능 | `onRefresh` 콜백으로 데이터 재요청 |

---

### Contract 2: AI 기반 콘텐츠 자동 생성

> PRD 매핑: 기능 2 - "수집된 GitHub 활동 데이터를 기반으로 마케팅 콘텐츠를 자동 생성하고 싶다"

#### 3.2.1 OpenAI API 유틸리티

**파일**: `src/lib/openai.ts`

```typescript
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateContent(
  activity: GitHubActivity,
  platform: Platform
): Promise<GeneratedContent> {
  // 플랫폼별 프롬프트 선택
  // gpt-4o-mini 모델 호출
  // 생성된 콘텐츠 파싱 및 반환
}

export async function generateAllPlatformContent(
  activity: GitHubActivity
): Promise<GeneratedContent[]> {
  // LinkedIn, X, Blog 3종 동시 생성
  // Promise.all로 병렬 처리
}
```

#### 3.2.2 프롬프트 템플릿

**파일**: `src/lib/prompts.ts`

```typescript
export function getLinkedInPrompt(activity: GitHubActivity): string {
  // LinkedIn 전문가 톤, 500-1500자
  // 활동 하이라이트 기반 전문성 어필
}

export function getTwitterPrompt(activity: GitHubActivity): string {
  // X(Twitter) 캐주얼 톤, 280자 이내
  // 해시태그 포함, 임팩트 있는 한줄 요약
}

export function getBlogPrompt(activity: GitHubActivity): string {
  // 블로그 교육적 톤, 1000-3000자
  // 기술적 인사이트, 학습 내용 공유
}

export function getPromptByPlatform(
  platform: Platform,
  activity: GitHubActivity
): string {
  // 플랫폼에 따른 프롬프트 라우팅
}
```

#### 3.2.3 콘텐츠 생성 API

**파일**: `src/app/api/content/generate/route.ts`

```typescript
import { auth } from "@/lib/auth";
import { generateAllPlatformContent } from "@/lib/openai";

export async function POST(request: Request): Promise<Response> {
  // 1. 세션 인증 확인
  // 2. Request body에서 GitHubActivity 데이터 수신
  // 3. 3개 플랫폼 콘텐츠 동시 생성
  // 4. GeneratedContent[] 반환
}
```

#### 3.2.4 콘텐츠 생성 버튼

**파일**: `src/components/dashboard/GenerateButton.tsx`

```typescript
"use client";

interface GenerateButtonProps {
  activity: GitHubActivity | null;
  onGenerate: (contents: GeneratedContent[]) => void;
  isGenerating: boolean;
}

export function GenerateButton({
  activity,
  onGenerate,
  isGenerating,
}: GenerateButtonProps) {
  // 활동 데이터 없으면 비활성화
  // 생성 중 로딩 스피너 표시
  // shadcn/ui Button 사용
}
```

**shadcn/ui 사용 컴포넌트**: Button (loading state)

**수용 기준 매핑**:

| PRD 수용 기준 | 구현 방법 |
|--------------|----------|
| 활동 데이터 기반 콘텐츠 생성 | `generateAllPlatformContent(activity)` 호출 |
| LinkedIn/X/블로그 3종 동시 생성 | `Promise.all`로 3개 플랫폼 프롬프트 병렬 호출 |
| 플랫폼별 톤/길이 최적화 | `getPromptByPlatform()`에서 플랫폼별 상세 프롬프트 분기 |
| 생성 중 로딩 상태 표시 | `isGenerating` 상태 + Button 로딩 스피너 |
| 생성 실패 시 에러 표시 | try-catch + toast 알림 (sonner) |

---

### Contract 3: 콘텐츠 관리 대시보드

> PRD 매핑: 기능 3 - "생성된 콘텐츠를 관리하고 편집할 수 있는 대시보드를 사용하고 싶다"

#### 3.3.1 콘텐츠 카드 컴포넌트

**파일**: `src/components/dashboard/ContentCard.tsx`

```typescript
"use client";

interface ContentCardProps {
  content: GeneratedContent;
  onEdit: (id: string, newContent: string) => void;
  onCopy: (text: string) => void;
  onDelete: (id: string) => void;
}

export function ContentCard({
  content,
  onEdit,
  onCopy,
  onDelete,
}: ContentCardProps) {
  // 플랫폼별 아이콘/색상 배지
  // 콘텐츠 본문 프리뷰
  // 복사 버튼 (클립보드 API)
  // 편집 버튼 (모달 열기)
  // 삭제 버튼
  // 생성 시간 표시
}
```

#### 3.3.2 콘텐츠 목록 + 필터

**파일**: `src/components/dashboard/ContentList.tsx`

```typescript
"use client";

interface ContentListProps {
  contents: GeneratedContent[];
  onEdit: (id: string, newContent: string) => void;
  onCopy: (text: string) => void;
  onDelete: (id: string) => void;
}

export function ContentList({
  contents,
  onEdit,
  onCopy,
  onDelete,
}: ContentListProps) {
  // 플랫폼별 필터 (전체/LinkedIn/X/Blog) - shadcn/ui Tabs
  // 필터링된 콘텐츠 목록 렌더링
  // 빈 상태 안내 메시지
}
```

#### 3.3.3 콘텐츠 편집 모달

**파일**: `src/components/dashboard/ContentEditor.tsx`

```typescript
"use client";

interface ContentEditorProps {
  content: GeneratedContent | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, newContent: string) => void;
}

export function ContentEditor({
  content,
  isOpen,
  onClose,
  onSave,
}: ContentEditorProps) {
  // shadcn/ui Dialog로 모달 구현
  // shadcn/ui Textarea로 편집 영역
  // 글자 수 카운터 (플랫폼별 제한 표시)
  // 저장/취소 버튼
}
```

#### 3.3.4 대시보드 페이지

**파일**: `src/app/dashboard/page.tsx`

```typescript
"use client";

export default function DashboardPage() {
  // useGitHubActivity 훅으로 활동 데이터 관리
  // useContentGeneration 훅으로 콘텐츠 관리
  // 레이아웃: ActivitySummary (상단) + GenerateButton + ContentList (하단)
  // 인증 안 된 경우 로그인 페이지로 리다이렉트
}
```

**shadcn/ui 사용 컴포넌트**: Card, Tabs, TabsList, TabsTrigger, TabsContent, Dialog, DialogContent, DialogHeader, DialogTitle, Textarea, Badge, Button, Skeleton, Toast (sonner)

**수용 기준 매핑**:

| PRD 수용 기준 | 구현 방법 |
|--------------|----------|
| 활동 요약 대시보드 표시 | `ActivitySummary` 컴포넌트로 상단 카드 영역 |
| 생성된 콘텐츠 카드 형태 표시 | `ContentCard` 컴포넌트, shadcn/ui Card 사용 |
| 콘텐츠 복사 기능 | `navigator.clipboard.writeText()` + toast 알림 |
| 콘텐츠 편집 기능 | `ContentEditor` Dialog + Textarea, 로컬 상태 업데이트 |
| 플랫폼별 필터링 | shadcn/ui Tabs (전체/LinkedIn/X/Blog) |
| 반응형 레이아웃 | Tailwind CSS 반응형 유틸리티 (sm/md/lg 브레이크포인트) |

---

## 4. 데이터 모델

### 4.1 타입 정의

**파일**: `src/types/index.ts`

```typescript
// ========== 플랫폼 관련 ==========

export type Platform = "linkedin" | "twitter" | "blog";

export const PLATFORM_LABELS: Record<Platform, string> = {
  linkedin: "LinkedIn",
  twitter: "X (Twitter)",
  blog: "Blog",
};

// ========== GitHub 활동 데이터 ==========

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
  url: string;
}

export interface IssueSummary {
  repo: string;
  title: string;
  state: "open" | "closed";
  date: string;
  url: string;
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
  periodStart: string; // ISO date
  periodEnd: string;   // ISO date
}

// ========== 생성된 콘텐츠 ==========

export interface GeneratedContent {
  id: string;
  platform: Platform;
  content: string;
  createdAt: string;      // ISO datetime
  updatedAt: string;      // ISO datetime
  characterCount: number;
  isEdited: boolean;
}

// ========== API 요청/응답 ==========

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

// ========== NextAuth 타입 확장 ==========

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
```

---

## 5. API 설계

### 5.1 API 라우트 목록

| Method | Endpoint | 설명 | 인증 필요 |
|--------|----------|------|----------|
| GET/POST | `/api/auth/[...nextauth]` | NextAuth 인증 핸들러 | - |
| POST | `/api/github/activity` | GitHub 활동 데이터 수집 | O |
| POST | `/api/content/generate` | AI 콘텐츠 3종 생성 | O |

### 5.2 각 API 상세

#### API 1: GitHub 활동 데이터 수집

**엔드포인트**: `POST /api/github/activity`

**파일**: `src/app/api/github/activity/route.ts`

**인증**: NextAuth 세션 기반 (accessToken 필요)

**Request**: Body 없음 (세션에서 토큰 추출)

**Response (200)**:
```json
{
  "activity": {
    "username": "string",
    "avatarUrl": "string",
    "totalCommits": 42,
    "totalPullRequests": 8,
    "totalIssues": 5,
    "totalReviews": 12,
    "topRepositories": [
      {
        "name": "repo-name",
        "commits": 15,
        "pullRequests": 3,
        "issues": 2,
        "reviews": 4,
        "language": "TypeScript"
      }
    ],
    "recentCommits": [...],
    "recentPullRequests": [...],
    "recentIssues": [...],
    "recentReviews": [...],
    "periodStart": "2026-01-10T00:00:00Z",
    "periodEnd": "2026-02-09T00:00:00Z"
  }
}
```

**Response (401)**:
```json
{
  "error": "UNAUTHORIZED",
  "message": "로그인이 필요합니다."
}
```

**Response (500)**:
```json
{
  "error": "GITHUB_API_ERROR",
  "message": "GitHub 데이터를 가져오는 중 오류가 발생했습니다."
}
```

**핵심 로직**:
1. `auth()` 호출로 세션 검증
2. 세션의 `accessToken`으로 Octokit 인스턴스 생성
3. 30일 전 날짜 계산 (`since` 파라미터)
4. `Promise.all`로 커밋/PR/이슈/리뷰 4종 API 병렬 호출
5. 리포지토리별 집계 후 `GitHubActivity` 객체 구성
6. JSON 응답 반환

---

#### API 2: AI 콘텐츠 생성

**엔드포인트**: `POST /api/content/generate`

**파일**: `src/app/api/content/generate/route.ts`

**인증**: NextAuth 세션 기반

**Request Body**:
```json
{
  "activity": { /* GitHubActivity 객체 */ }
}
```

**Response (200)**:
```json
{
  "contents": [
    {
      "id": "uuid-1",
      "platform": "linkedin",
      "content": "생성된 LinkedIn 콘텐츠...",
      "createdAt": "2026-02-09T10:30:00Z",
      "updatedAt": "2026-02-09T10:30:00Z",
      "characterCount": 850,
      "isEdited": false
    },
    {
      "id": "uuid-2",
      "platform": "twitter",
      "content": "생성된 X 콘텐츠...",
      "createdAt": "2026-02-09T10:30:00Z",
      "updatedAt": "2026-02-09T10:30:00Z",
      "characterCount": 240,
      "isEdited": false
    },
    {
      "id": "uuid-3",
      "platform": "blog",
      "content": "생성된 블로그 콘텐츠...",
      "createdAt": "2026-02-09T10:30:00Z",
      "updatedAt": "2026-02-09T10:30:00Z",
      "characterCount": 2100,
      "isEdited": false
    }
  ]
}
```

**Response (400)**:
```json
{
  "error": "INVALID_REQUEST",
  "message": "활동 데이터가 필요합니다."
}
```

**Response (500)**:
```json
{
  "error": "OPENAI_API_ERROR",
  "message": "콘텐츠 생성 중 오류가 발생했습니다."
}
```

**핵심 로직**:
1. `auth()` 호출로 세션 검증
2. Request body에서 `activity` 데이터 파싱
3. 3개 플랫폼에 대해 `Promise.all`로 병렬 생성:
   - `generateContent(activity, "linkedin")`
   - `generateContent(activity, "twitter")`
   - `generateContent(activity, "blog")`
4. 각 결과에 `crypto.randomUUID()`로 ID 부여
5. `GenerateContentResponse` 형태로 반환

---

## 6. Custom Hooks 설계

### 6.1 useGitHubActivity

**파일**: `src/hooks/useGitHubActivity.ts`

```typescript
interface UseGitHubActivityReturn {
  activity: GitHubActivity | null;
  isLoading: boolean;
  error: string | null;
  fetchActivity: () => Promise<void>;
}

export function useGitHubActivity(): UseGitHubActivityReturn {
  // useState로 activity, isLoading, error 관리
  // fetchActivity: POST /api/github/activity 호출
  // 에러 핸들링 포함
}
```

### 6.2 useContentGeneration

**파일**: `src/hooks/useContentGeneration.ts`

```typescript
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
  // useState로 contents 배열 관리
  // generateContents: POST /api/content/generate 호출
  // editContent: 로컬 상태에서 콘텐츠 수정
  // deleteContent: 로컬 상태에서 콘텐츠 삭제
  // copyContent: navigator.clipboard.writeText() + toast
  // filterByPlatform: 플랫폼별 필터링 로직
}
```

---

## 7. shadcn/ui 컴포넌트 활용 계획

### 7.1 설치 대상 컴포넌트

| 컴포넌트 | 사용처 | 용도 |
|----------|--------|------|
| Button | LoginButton, GenerateButton, ContentCard | 주요 액션 버튼 (variant: default, outline, ghost, destructive) |
| Card | ActivitySummary, ContentCard | 정보 카드 레이아웃 (CardHeader, CardTitle, CardDescription, CardContent, CardFooter) |
| Badge | ContentCard, ActivitySummary | 플랫폼 라벨 (LinkedIn=blue, X=gray, Blog=green), 상태 표시 |
| Tabs | ContentList | 플랫폼별 필터 (TabsList, TabsTrigger, TabsContent) |
| Dialog | ContentEditor | 편집 모달 (DialogContent, DialogHeader, DialogTitle, DialogFooter) |
| Textarea | ContentEditor | 콘텐츠 편집 영역 |
| Skeleton | ActivitySummary, ContentList | 로딩 상태 표시 |
| Sonner (Toast) | 전역 | 복사 완료, 에러 알림, 생성 완료 알림 |

### 7.2 설치 명령어

```bash
npx shadcn@latest init
npx shadcn@latest add button card badge tabs dialog textarea skeleton sonner
```

---

## 8. 구현 페이즈

### Phase 1: 프로젝트 초기 세팅

**목표**: 개발 환경 구축 및 기본 레이아웃 완성

**작업 항목**:
1. Next.js 15 프로젝트 생성 (`create-next-app`)
2. TypeScript, Tailwind CSS, ESLint 설정 확인
3. shadcn/ui 초기화 + 컴포넌트 설치 (button, card, badge, tabs, dialog, textarea, skeleton, sonner)
4. NextAuth.js v5 설정 (`src/lib/auth.ts`)
5. AuthProvider 래퍼 (`src/providers/AuthProvider.tsx`)
6. 환경변수 파일 구성 (`.env.local`)
7. 루트 레이아웃 (`src/app/layout.tsx`) - AuthProvider, Toaster 포함
8. Header 컴포넌트 (`src/components/layout/Header.tsx`)
9. 랜딩 페이지 (`src/app/page.tsx`) - 로그인 CTA
10. 타입 정의 (`src/types/index.ts`)
11. 상수 정의 (`src/constants/index.ts`)

**완료 기준**:
- `pnpm dev` 실행 시 랜딩 페이지 정상 표시
- GitHub OAuth 로그인/로그아웃 동작
- shadcn/ui 컴포넌트 정상 렌더링

**관련 파일**:
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/lib/auth.ts`
- `src/app/api/auth/[...nextauth]/route.ts`
- `src/providers/AuthProvider.tsx`
- `src/components/layout/Header.tsx`
- `src/components/auth/LoginButton.tsx`
- `src/types/index.ts`
- `src/constants/index.ts`

---

### Phase 2: GitHub 연동 (Contract 1)

**목표**: GitHub OAuth 인증 및 활동 데이터 수집 완성

**작업 항목**:
1. GitHub API 유틸리티 (`src/lib/github.ts`) - Octokit 기반
2. GitHub 활동 수집 API (`src/app/api/github/activity/route.ts`)
3. `useGitHubActivity` 훅 (`src/hooks/useGitHubActivity.ts`)
4. ActivitySummary 컴포넌트 (`src/components/dashboard/ActivitySummary.tsx`)
5. 대시보드 페이지 기본 구조 (`src/app/dashboard/page.tsx`)

**완료 기준**:
- 로그인 후 대시보드에서 활동 데이터 표시
- 커밋/PR/이슈/리뷰 수치 정확히 집계
- 새로고침 버튼으로 데이터 갱신
- 로딩/에러 상태 정상 처리

**관련 파일**:
- `src/lib/github.ts`
- `src/app/api/github/activity/route.ts`
- `src/hooks/useGitHubActivity.ts`
- `src/components/dashboard/ActivitySummary.tsx`
- `src/app/dashboard/page.tsx`

---

### Phase 3: AI 콘텐츠 생성 (Contract 2)

**목표**: OpenAI API 연동 및 3종 콘텐츠 동시 생성

**작업 항목**:
1. OpenAI 유틸리티 (`src/lib/openai.ts`)
2. 프롬프트 템플릿 (`src/lib/prompts.ts`) - 3개 플랫폼
3. 콘텐츠 생성 API (`src/app/api/content/generate/route.ts`)
4. `useContentGeneration` 훅 (`src/hooks/useContentGeneration.ts`)
5. GenerateButton 컴포넌트 (`src/components/dashboard/GenerateButton.tsx`)
6. ContentCard 컴포넌트 (`src/components/dashboard/ContentCard.tsx`)

**완료 기준**:
- "콘텐츠 생성" 버튼 클릭 시 3종 콘텐츠 동시 생성
- 각 플랫폼별 톤/길이가 다른 콘텐츠 생성
- 생성 중 로딩 상태 표시
- 생성 실패 시 에러 toast 알림

**관련 파일**:
- `src/lib/openai.ts`
- `src/lib/prompts.ts`
- `src/app/api/content/generate/route.ts`
- `src/hooks/useContentGeneration.ts`
- `src/components/dashboard/GenerateButton.tsx`
- `src/components/dashboard/ContentCard.tsx`

---

### Phase 4: 대시보드 완성 (Contract 3)

**목표**: 콘텐츠 관리 기능 완성 및 전체 통합

**작업 항목**:
1. ContentList 컴포넌트 (`src/components/dashboard/ContentList.tsx`) - 필터 포함
2. ContentEditor 컴포넌트 (`src/components/dashboard/ContentEditor.tsx`) - 편집 모달
3. 대시보드 페이지 통합 (`src/app/dashboard/page.tsx`) - 모든 컴포넌트 조합
4. 복사 기능 구현 (Clipboard API + toast)
5. 반응형 레이아웃 적용 (모바일/태블릿/데스크톱)
6. 에러 바운더리 및 빈 상태 처리
7. Footer 컴포넌트 (`src/components/layout/Footer.tsx`)

**완료 기준**:
- 플랫폼별 필터링 동작 (전체/LinkedIn/X/Blog)
- 콘텐츠 편집 후 저장 시 로컬 상태 반영
- 복사 버튼 클릭 시 클립보드 복사 + toast
- 모바일~데스크톱 반응형 레이아웃
- 빈 상태, 에러 상태 안내 메시지 표시

**관련 파일**:
- `src/components/dashboard/ContentList.tsx`
- `src/components/dashboard/ContentEditor.tsx`
- `src/app/dashboard/page.tsx`
- `src/components/layout/Footer.tsx`

---

## 9. 검증 매트릭스

| PRD 기능 | TECH_SPEC 구현 | 핵심 파일 | 테스트 기준 |
|----------|---------------|----------|-----------|
| 기능 1: GitHub 계정 연동 | Contract 1: NextAuth + Octokit | `src/lib/auth.ts`, `src/lib/github.ts`, `src/app/api/github/activity/route.ts` | OAuth 로그인 성공, 활동 데이터 4종 수집 확인 |
| 기능 1: 활동 데이터 표시 | Contract 1: ActivitySummary | `src/components/dashboard/ActivitySummary.tsx`, `src/hooks/useGitHubActivity.ts` | 커밋/PR/이슈/리뷰 수치 표시, 로딩/에러 상태 처리 |
| 기능 2: AI 콘텐츠 생성 | Contract 2: OpenAI + 프롬프트 | `src/lib/openai.ts`, `src/lib/prompts.ts`, `src/app/api/content/generate/route.ts` | 3종 콘텐츠 동시 생성, 플랫폼별 톤/길이 차이 확인 |
| 기능 2: 생성 UI | Contract 2: GenerateButton | `src/components/dashboard/GenerateButton.tsx`, `src/hooks/useContentGeneration.ts` | 버튼 클릭 시 생성, 로딩/에러 상태 표시 |
| 기능 3: 콘텐츠 카드 | Contract 3: ContentCard + ContentList | `src/components/dashboard/ContentCard.tsx`, `src/components/dashboard/ContentList.tsx` | 카드 렌더링, 플랫폼별 필터링 동작 |
| 기능 3: 편집/복사 | Contract 3: ContentEditor | `src/components/dashboard/ContentEditor.tsx` | 편집 모달 동작, 클립보드 복사 확인 |
| 기능 3: 대시보드 통합 | Contract 3: DashboardPage | `src/app/dashboard/page.tsx` | 전체 레이아웃, 반응형, 빈 상태 처리 |

---

## 10. 의존성 목록

### 10.1 production dependencies

```json
{
  "next": "^15.0.0",
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "next-auth": "^5.0.0-beta",
  "octokit": "^4.0.0",
  "openai": "^4.0.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.1.0",
  "tailwind-merge": "^2.2.0",
  "lucide-react": "^0.400.0",
  "sonner": "^1.7.0",
  "@radix-ui/react-dialog": "^1.0.0",
  "@radix-ui/react-tabs": "^1.0.0",
  "@radix-ui/react-slot": "^1.0.0"
}
```

### 10.2 devDependencies

```json
{
  "typescript": "^5.5.0",
  "@types/node": "^22.0.0",
  "@types/react": "^19.0.0",
  "@types/react-dom": "^19.0.0",
  "tailwindcss": "^3.4.0",
  "postcss": "^8.4.0",
  "autoprefixer": "^10.4.0",
  "eslint": "^9.0.0",
  "eslint-config-next": "^15.0.0"
}
```
