import { CommunityPostSections } from "@/components/community/community-post-sections";
import { WebviewCommunityShell } from "@/components/community/webview-community-shell";

const CATEGORY_LABELS: Record<string, string> = {
  article: "IT이슈",
  find: "팀 찾기",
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
    <WebviewCommunityShell>
      <CommunityPostSections
        categoryLabel={categoryLabel}
        categoryPath={categoryPath}
        communityPath="/webview/community"
        edgeToEdge
      />
    </WebviewCommunityShell>
  );
}
