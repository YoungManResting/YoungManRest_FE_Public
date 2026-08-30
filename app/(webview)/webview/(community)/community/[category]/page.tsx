import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import {
  getCommunityBoards,
  getCommunityPosts,
  getPopularCommunityPosts,
} from "@/lib/community/server-api";

const CATEGORY_LABELS: Record<string, string> = {
  it: "IT이슈",
  team: "팀 찾기",
};

export default async function WebviewCommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryPath = decodeURIComponent(category);
  const categoryLabel =
    CATEGORY_LABELS[categoryPath] ?? categoryPath.replaceAll("-", " ");
  const [boards, posts, popularPosts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(categoryPath),
    getPopularCommunityPosts(),
  ]);

  return (
    <CommunityShell boards={boards} latestPost={posts[0] ?? null}>
      <CommunityPostSections
        categoryLabel={categoryLabel}
        posts={posts}
        popularPosts={popularPosts}
        communityPath="/webview/community"
        edgeToEdge
      />
    </CommunityShell>
  );
}
