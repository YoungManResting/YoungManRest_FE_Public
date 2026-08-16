import { WebviewCommunityPostPage } from "@/components/community/webview-community-post-page";

const CATEGORY_LABELS: Record<string, string> = {
  article: "IT이슈",
  find: "팀 찾기",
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
  const title = decodeURIComponent(slug).replaceAll("-", " ");

  return (
    <WebviewCommunityPostPage
      categoryLabel={categoryLabel}
      categoryPath={categoryPath}
      title={title}
    />
  );
}
