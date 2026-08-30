import type { CommunityPost } from "@/lib/community/server-api";

/** 게시글 제목과 ID를 하나의 공유 가능한 경로 세그먼트로 만든다. */
export function communityPostSlug(title: string, postId: number) {
  const titleSlug = title
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

  return `${encodeURIComponent(titleSlug)}-${postId}`;
}

export function communityPostHref(post: CommunityPost, communityPath: string) {
  return `${communityPath}/${post.boardSlug}/${communityPostSlug(post.seoSlug ?? post.title, post.id)}`;
}

export function parseCommunityPostSlug(slug: string) {
  const decodedSlug = decodeURIComponent(slug);
  const match = /^(.*)-(\d+)$/.exec(decodedSlug);

  if (!match) {
    return { title: decodedSlug, postId: null };
  }

  return { title: match[1], postId: Number(match[2]) };
}
