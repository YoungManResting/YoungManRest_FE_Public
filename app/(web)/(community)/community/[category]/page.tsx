import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CommunityPostSections } from "@/components/community/community-post-sections";
import {
  getCommunityBoard,
  getCommunityPosts,
} from "@/lib/community/server-api";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const board = await getCommunityBoard(decodeURIComponent(category));
  if (!board) notFound();

  return {
    title: `커뮤니티 - ${board.name} - 쉬었음.com`,
    description: `${board.name} 관련 개발자 커뮤니티 게시글을 확인하세요.`,
    alternates: { canonical: `/community/${encodeURIComponent(board.slug)}` },
    robots: (await searchParams).q?.trim() ? { index: false, follow: false } : undefined,
  };
}

export default async function CommunityCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const searchQuery = (await searchParams).q?.trim() ?? "";
  const [board, posts] = await Promise.all([
    getCommunityBoard(decodedCategory),
    getCommunityPosts(decodedCategory, searchQuery),
  ]);
  if (!board) notFound();

  return (
    <CommunityPostSections
      categoryLabel={board.name}
      posts={posts}
      searchQuery={searchQuery}
      isSearching={Boolean(searchQuery)}
      showWriteAction
    />
  );
}
