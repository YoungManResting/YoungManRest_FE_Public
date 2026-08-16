import { WebviewCommunityPostPage } from "@/components/community/webview-community-post-page";

const CATEGORY_LABELS: Record<string, string> = {
  "자유게시판": "자유게시판",
  "IT-취업": "IT 취업",
  "프로젝트": "프로젝트",
  "알고리즘-스터디": "알고리즘 스터디",
  "정보": "정보",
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
