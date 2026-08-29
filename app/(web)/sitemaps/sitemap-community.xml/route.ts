import { communityPostHref } from "@/lib/community/post-url";
import { getCommunityBoards, getCommunityPosts } from "@/lib/community/server-api";
import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

/** 공개 커뮤니티의 게시판과 게시글을 현재 데이터로 생성한다. */
export async function GET() {
  const [boards, posts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(),
  ]);

  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/community`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...boards.map((board) => ({
      url: `${SITE_ORIGIN}/community/${encodeURIComponent(board.slug)}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: `${SITE_ORIGIN}${communityPostHref(post, "/community")}`,
      lastModified: post.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ]);
}
