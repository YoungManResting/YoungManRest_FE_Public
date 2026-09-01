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
  primaryKeywords: string[] | null;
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

/** 커뮤니티 공통 레이아웃에서 활성 게시판 목록을 읽는다. */
export async function getCommunityBoards(): Promise<CommunityBoard[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/community/boards`);
    if (!response.ok) return [];

    const { boards } = (await response.json()) as CommunityBoardListResponse;
    return boards;
  } catch {
    return [];
  }
}

/** slug에 해당하는 활성 게시판을 조회한다. */
export async function getCommunityBoard(boardSlug: string): Promise<CommunityBoard | null> {
  const boards = await getCommunityBoards();

  return boards.find((board) => board.slug === boardSlug) ?? null;
}

/** 커뮤니티 목록과 게시판별 최신 게시글을 읽는다. */
export async function getCommunityPosts(boardSlug?: string): Promise<CommunityPost[]> {
  const query = boardSlug ? `?boardSlug=${encodeURIComponent(boardSlug)}` : "";

  try {
    const response = await fetch(`${API_BASE_URL}/api/community/posts${query}`);
    if (!response.ok) return [];

    const { posts } = (await response.json()) as CommunityPostListResponse;
    return posts;
  } catch {
    return [];
  }
}

/** 게시글 상세 화면에 필요한 본문 첫 이미지 정보를 읽는다. */
export async function getCommunityPost(postId: number): Promise<CommunityPostDetail | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/community/posts/${postId}`);
    if (!response.ok) return null;

    return (await response.json()) as CommunityPostDetail;
  } catch {
    return null;
  }
}

/** 상세 화면의 댓글 목록을 읽는다. */
export async function getCommunityComments(postId: number): Promise<CommunityComment[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/community/posts/${postId}/comments`);
    if (!response.ok) return [];

    const { comments } = (await response.json()) as CommunityCommentListResponse;
    return comments;
  } catch {
    return [];
  }
}

/** 조회수 기준 상위 세 게시글을 읽는다. */
export async function getPopularCommunityPosts(): Promise<CommunityPost[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/community/posts/popular`);
    if (!response.ok) return [];

    const { posts } = (await response.json()) as CommunityPostListResponse;
    return posts;
  } catch {
    return [];
  }
}
