import { CommunityPostSections } from "@/components/community/community-post-sections";
import { CommunityShell } from "@/components/community/webview/community-shell";
import {
  getCommunityBoards,
  getCommunityPosts,
  getPopularCommunityPosts,
} from "@/lib/community/server-api";

export default async function WebviewCommunityPageRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const searchQuery = (await searchParams).q?.trim() ?? "";
  const isSearching = Boolean(searchQuery);
  const [boards, posts, popularPosts] = await Promise.all([
    getCommunityBoards(),
    getCommunityPosts(undefined, searchQuery),
    isSearching ? Promise.resolve(undefined) : getPopularCommunityPosts(),
  ]);

  return (
    <CommunityShell boards={boards}>
      <CommunityPostSections
        categoryLabel="전체"
        posts={posts}
        popularPosts={popularPosts}
        communityPath="/webview/community"
        searchQuery={searchQuery}
        isSearching={isSearching}
      />
    </CommunityShell>
  );
}
