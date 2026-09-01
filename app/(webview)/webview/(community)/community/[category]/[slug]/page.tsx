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
import { notFound } from "next/navigation";

export default async function WebviewCommunityPostRoute({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const categoryPath = decodeURIComponent(category);
  const { postId } = parseCommunityPostSlug(slug);
  const [post, relatedPosts, comments, currentUser] = await Promise.all([
    postId ? getCommunityPost(postId) : null,
    getCommunityPosts(categoryPath).then((posts) =>
      posts.filter((candidate) => candidate.id !== postId).slice(0, 3),
    ),
    postId ? getCommunityComments(postId) : [],
    getSessionUser(),
  ]);
  if (!post || post.boardSlug !== categoryPath) notFound();

  return (
    <CommunityPostNavigation>
      <CommunityPostViewTracker postId={post.id} />
      <CommunityPost
        categoryPath={categoryPath}
        comments={comments}
        currentUserId={currentUser?.userId ?? null}
        post={post}
        relatedPosts={relatedPosts}
      />
    </CommunityPostNavigation>
  );
}
