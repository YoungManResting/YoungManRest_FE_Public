import { WebviewCommunityPage } from "@/components/community/webview-community-page";

const CATEGORY_LABELS: Record<string, string> = {
  "자유게시판": "자유게시판",
  "IT-취업": "IT 취업",
  "프로젝트": "프로젝트",
  "알고리즘-스터디": "알고리즘 스터디",
  "정보": "정보",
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

  return (
    <WebviewCommunityPage
      categoryLabel={categoryLabel}
      categoryPath={categoryPath}
    />
  );
}
