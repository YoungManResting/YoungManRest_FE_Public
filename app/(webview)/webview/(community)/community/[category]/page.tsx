import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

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
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(categoryPath),
    getPopularCommunityPosts(),
  ]);

  return (
    <CommunityShell latestPost={posts[0] ?? null}>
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
