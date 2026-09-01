import type { JSONContent } from "@tiptap/core";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

export type CommunityBoard = {
  id: number;
  slug: string;
  name: string;
};

export type CommunityPost = {
  id: number;
  boardSlug: string;
  boardName: string;
  title: string;
  seoSlug: string | null;
  primaryKeywords: string[];
  sourceUrl: string | null;
  authorNickname: string;
  anonymous: boolean;
  thumbnailUrl: string | null;
  viewCount: number;
  commentCount: number;
  createdAt: string;
};

export type CommunityPostDetail = CommunityPost & {
  content: JSONContent;
  metaDescription: string | null;
  faqs: CommunityPostFaq[] | null;
  aiSummary: string | null;
};

export type CommunityPostFaq = {
  question: string;
  answer: string;
};

export type CommunityComment = {
  id: number;
  authorId: number;
  authorNickname: string;
  content: string;
  parentCommentId: number | null;
  createdAt: string;
};

type CommunityBoardListResponse = {
  boards: CommunityBoard[];
};

type CommunityPostListResponse = {
  posts: CommunityPost[];
};

type CommunityCommentListResponse = {
  comments: CommunityComment[];
};

async function getCommunityData<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`);

    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

/** 커뮤니티 공통 레이아웃에서 활성 게시판 목록을 읽는다. */
export async function getCommunityBoards(): Promise<CommunityBoard[]> {
  return (await getCommunityData<CommunityBoardListResponse>("/api/community/boards"))?.boards ?? [];
}

/** slug에 해당하는 활성 게시판을 조회한다. */
export async function getCommunityBoard(boardSlug: string): Promise<CommunityBoard | null> {
  const boards = await getCommunityBoards();

  return boards.find((board) => board.slug === boardSlug) ?? null;
}

/** 커뮤니티 목록과 게시판별 최신 게시글을 읽는다. */
export async function getCommunityPosts(boardSlug?: string, searchQuery?: string): Promise<CommunityPost[]> {
  const parameters = new URLSearchParams();
  if (boardSlug) parameters.set("boardSlug", boardSlug);
  if (searchQuery?.trim()) parameters.set("q", searchQuery.trim());
  const query = parameters.size > 0 ? `?${parameters}` : "";

  return (await getCommunityData<CommunityPostListResponse>(`/api/community/posts${query}`))?.posts ?? [];
}

/** 게시글 상세 화면에 필요한 본문 첫 이미지 정보를 읽는다. */
export async function getCommunityPost(postId: number): Promise<CommunityPostDetail | null> {
  return getCommunityData<CommunityPostDetail>(`/api/community/posts/${postId}`);
}

/** 상세 화면의 댓글 목록을 읽는다. */
export async function getCommunityComments(postId: number): Promise<CommunityComment[]> {
  return (await getCommunityData<CommunityCommentListResponse>(`/api/community/posts/${postId}/comments`))?.comments ?? [];
}

/** 조회수 기준 상위 세 게시글을 읽는다. */
export async function getPopularCommunityPosts(): Promise<CommunityPost[]> {
  return (await getCommunityData<CommunityPostListResponse>("/api/community/posts/popular"))?.posts ?? [];
}
