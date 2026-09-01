import type { Metadata } from "next";

import { CommunityPostSections } from "@/components/community/community-post-sections";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const isSearching = Boolean((await searchParams).q?.trim());

  return {
    title: "커뮤니티 - 쉬었음.com",
    description: "개발자 취업 준비, 스터디, IT 이슈를 이야기하는 쉬었음.com 커뮤니티입니다.",
    alternates: { canonical: "/community" },
    robots: isSearching ? { index: false, follow: false } : undefined,
  };
}

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const searchQuery = (await searchParams).q?.trim() ?? "";
  const isSearching = Boolean(searchQuery);
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(undefined, searchQuery),
    isSearching ? Promise.resolve(undefined) : getPopularCommunityPosts(),
  ]);

  return (
    <CommunityPostSections
      categoryLabel="전체"
      posts={posts}
      popularPosts={popularPosts}
      searchQuery={searchQuery}
      isSearching={isSearching}
      showWriteAction
    />
  );
}
