import { CommunityPost } from "@/components/community/webview/community-post";
import { CommunityPostViewTracker } from "@/components/community/community-post-view-tracker";
import { parseCommunityPostSlug } from "@/lib/community/post-url";

const CATEGORY_LABELS: Record<string, string> = {
  it: "IT이슈",
  team: "팀 찾기",
};

export default async function WebviewCommunityPostRoute({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const categoryPath = decodeURIComponent(category);
  const categoryLabel =
    CATEGORY_LABELS[categoryPath] ?? categoryPath.replaceAll("-", " ");
  const { postId, title: postSlug } = parseCommunityPostSlug(slug);
  const title = postSlug.replaceAll("-", " ");

  return (
    <>
      <CommunityPostViewTracker postId={postId} />
      <CommunityPost
        categoryLabel={categoryLabel}
        categoryPath={categoryPath}
        title={title}
      />
    </>
  );
}
