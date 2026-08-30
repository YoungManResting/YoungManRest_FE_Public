import { CommunityPost } from "@/components/community/webview/community-post";
import { CommunityPostViewTracker } from "@/components/community/community-post-view-tracker";
import { CommunityPostNavigation } from "@/components/community/webview/community-post-navigation";
import { parseCommunityPostSlug } from "@/lib/community/post-url";
import {
  getCommunityComments,
  getCommunityPost,
  getCommunityPosts,
} from "@/lib/community/server-api";
import { getSessionUser } from "@/lib/session";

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
  const [post, relatedPosts, comments, currentUser] = await Promise.all([
    postId ? getCommunityPost(postId) : null,
    getCommunityPosts(categoryPath).then((posts) =>
      posts.filter((candidate) => candidate.id !== postId).slice(0, 3),
    ),
    postId ? getCommunityComments(postId) : [],
    getSessionUser(),
  ]);
  const title = post?.title ?? postSlug.replaceAll("-", " ");

  return (
    <CommunityPostNavigation>
      <CommunityPostViewTracker postId={postId} />
      <CommunityPost
        categoryLabel={categoryLabel}
        categoryPath={categoryPath}
        comments={comments}
        currentUserId={currentUser?.userId ?? null}
        post={post}
        relatedPosts={relatedPosts}
        title={title}
      />
    </CommunityPostNavigation>
  );
}
