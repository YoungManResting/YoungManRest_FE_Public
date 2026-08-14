import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";

const CATEGORY_LABELS: Record<string, string> = {
  "자유게시판": "자유게시판",
  "IT-취업": "IT 취업",
  "프로젝트": "프로젝트",
  "알고리즘-스터디": "알고리즘 스터디",
  "정보": "정보",
};

export default async function CommunityCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const categoryLabel =
    CATEGORY_LABELS[decodedCategory] ?? decodedCategory.replaceAll("-", " ");

  return (
    <>
      <CommunityHero />
      <CommunityPostSections
        categoryLabel={categoryLabel}
        categoryPath={decodedCategory}
      />
    </>
  );
}
