import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import { getCommunityPosts, getPopularCommunityPosts } from "@/lib/community/server-api";

export default async function WebviewCommunityPageRoute() {
  const [posts, popularPosts] = await Promise.all([
    getCommunityPosts(),
    getPopularCommunityPosts(),
  ]);

  return (
    <CommunityShell latestPost={posts[0] ?? null}>
      <CommunityPostSections
        categoryLabel="전체"
        posts={posts}
        popularPosts={popularPosts}
        communityPath="/webview/community"
        edgeToEdge
      />
    </CommunityShell>
  );
}
