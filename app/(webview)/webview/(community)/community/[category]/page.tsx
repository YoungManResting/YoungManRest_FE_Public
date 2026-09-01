import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import {
  getCommunityBoards,
  getCommunityPosts,
} from "@/lib/community/server-api";
import { notFound } from "next/navigation";

export default async function WebviewCommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryPath = decodeURIComponent(category);
  const [boards, posts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(categoryPath),
  ]);
  const board = boards.find((candidate) => candidate.slug === categoryPath);
  if (!board) notFound();

  return (
    <CommunityShell boards={boards}>
      <CommunityPostSections
        categoryLabel={board.name}
        posts={posts}
        communityPath="/webview/community"
      />
    </CommunityShell>
  );
}
