import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPostSections } from "@/components/community/community-post-sections";

const CATEGORY_LABELS: Record<string, string> = {
  article: "IT이슈",
  find: "팀 찾기",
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
