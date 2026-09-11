import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { getWhatIsArticleSummaries } from "@/lib/what-is/articles";

/** What Is 목록과 공개 글을 현재 콘텐츠 목록으로 생성한다. */
export async function GET() {
  const articles = await getWhatIsArticleSummaries();

  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/what-is`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...articles.map(({ slug, updatedAt }) => ({
      url: `${SITE_ORIGIN}/what-is/${encodeURIComponent(slug)}`,
      lastModified: updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]);
}
