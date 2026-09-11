import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { getWhatIsArticleSlugs } from "@/lib/what-is/articles";

/** What Is 목록과 공개 글을 현재 콘텐츠 목록으로 생성한다. */
export async function GET() {
  const articleSlugs = await getWhatIsArticleSlugs();

  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/what-is`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...articleSlugs.map((slug) => ({
      url: `${SITE_ORIGIN}/what-is/${encodeURIComponent(slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]);
}
