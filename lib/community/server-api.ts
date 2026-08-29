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
  thumbnailUrl: string | null;
  viewCount: number;
  createdAt: string;
};

type CommunityBoardListResponse = {
  boards: CommunityBoard[];
};

type CommunityPostListResponse = {
  posts: CommunityPost[];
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
