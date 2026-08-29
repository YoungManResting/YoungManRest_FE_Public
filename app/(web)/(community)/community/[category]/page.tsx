import type { Metadata } from "next";

import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

const CATEGORY_LABELS: Record<string, string> = {
  it: "IT이슈",
  team: "팀 찾기",
};

function getCategoryLabel(category: string) {
  const decodedCategory = decodeURIComponent(category);

  return CATEGORY_LABELS[decodedCategory] ?? decodedCategory.replaceAll("-", " ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;

  return {
    title: `커뮤니티 - ${getCategoryLabel(category)} - 쉬었음.com`,
  };
}

export default async function CommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const categoryLabel = getCategoryLabel(category);
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(decodedCategory),
    getPopularCommunityPosts(),
  ]);

  return (
    <>
      <CommunityHero post={posts[0] ?? null} />
      <CommunityPostSections categoryLabel={categoryLabel} posts={posts} popularPosts={popularPosts} />
    </>
  );
}
