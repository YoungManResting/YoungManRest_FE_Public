import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import {
  getCommunityBoards,
  getCommunityPosts,
} from "@/lib/community/server-api";
import { notFound } from "next/navigation";

export default async function WebviewCommunityCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { category } = await params;
  const categoryPath = decodeURIComponent(category);
  const searchQuery = (await searchParams).q?.trim() ?? "";
  const [boards, posts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(categoryPath, searchQuery),
  ]);
  const board = boards.find((candidate) => candidate.slug === categoryPath);
  if (!board) notFound();

  return (
    <CommunityShell boards={boards}>
      <CommunityPostSections
        categoryLabel={board.name}
        posts={posts}
        communityPath="/webview/community"
        searchQuery={searchQuery}
        isSearching={Boolean(searchQuery)}
      />
    </CommunityShell>
  );
}
