import type { Metadata } from "next";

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
    <CommunityPostSections categoryLabel="전체" posts={posts} popularPosts={popularPosts} />
  );
}
