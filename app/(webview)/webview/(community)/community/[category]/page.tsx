import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import {
  getCommunityBoards,
  getCommunityPosts,
  getPopularCommunityPosts,
} from "@/lib/community/server-api";

export default async function WebviewCommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryPath = decodeURIComponent(category);
  const [boards, posts, popularPosts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(categoryPath),
    getPopularCommunityPosts(),
  ]);

  return (
    <CommunityShell boards={boards} latestPost={posts[0] ?? null}>
      <CommunityPostSections
        categoryLabel={boards.find((board) => board.slug === categoryPath)?.name ?? categoryPath}
        posts={posts}
        popularPosts={popularPosts}
        communityPath="/webview/community"
        edgeToEdge
      />
    </CommunityShell>
  );
}
