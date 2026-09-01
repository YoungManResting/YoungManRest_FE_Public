import type { Metadata } from "next";

import { CommunityPostSections } from "@/components/community/community-post-sections";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

export const metadata: Metadata = {
  title: "커뮤니티 - 쉬었음.com",
  description: "개발자 취업 준비, 스터디, IT 이슈를 이야기하는 쉬었음.com 커뮤니티입니다.",
  alternates: { canonical: "/community" },
};

export default async function CommunityPage() {
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(),
    getPopularCommunityPosts(),
  ]);

  return (
    <CommunityPostSections categoryLabel="전체" posts={posts} popularPosts={popularPosts} showWriteAction />
  );
}
