import type { Metadata } from "next";

import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";
import {
  getCommunityBoard,
  getCommunityPosts,
  getPopularCommunityPosts,
} from "@/lib/community/server-api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const board = await getCommunityBoard(decodeURIComponent(category));

  return {
    title: board ? `커뮤니티 - ${board.name} - 쉬었음.com` : "커뮤니티 - 쉬었음.com",
  };
}

export default async function CommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const [board, posts, popularPosts] = await Promise.all([
    getCommunityBoard(decodedCategory),
    getCommunityPosts(decodedCategory),
    getPopularCommunityPosts(),
  ]);

  return (
    <>
      <CommunityHero post={posts[0] ?? null} />
      <CommunityPostSections
        categoryLabel={board?.name ?? decodedCategory}
        posts={posts}
        popularPosts={popularPosts}
      />
    </>
  );
}
