import type { Metadata } from "next";

import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

export const metadata: Metadata = {
  title: "커뮤니티 - 쉬었음.com",
};

export default async function CommunityPage() {
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(),
    getPopularCommunityPosts(),
  ]);

  return (
    <>
      <CommunityHero post={posts[0] ?? null} />
      <CommunityPostSections categoryLabel="전체" posts={posts} popularPosts={popularPosts} />
    </>
  );
}
