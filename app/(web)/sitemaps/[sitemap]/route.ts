import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { getWhatIsArticleSummaries } from "@/lib/what-is/articles";
import { getLocalizedWhatIsArticles } from "@/lib/what-is/localized-api";
import { isWhatIsLocale, whatIsHref } from "@/lib/what-is/locales";

export async function GET(_request: Request, { params }: { params: Promise<{ sitemap: string }> }) {
  const { sitemap } = await params;
  const locale = /^sitemap-what-is-([a-z-]+)\.xml$/.exec(sitemap)?.[1];
  if (!locale || !isWhatIsLocale(locale)) return new Response(null, { status: 404 });
  const articles = locale === "ko" ? await getWhatIsArticleSummaries() : await getLocalizedWhatIsArticles(locale);
  return sitemapResponse([
    ...(articles.length ? [{ url: `${SITE_ORIGIN}${whatIsHref(locale)}` }] : []),
    ...articles.map(article => ({
      url: `${SITE_ORIGIN}${whatIsHref(locale, article.slug)}`, lastModified: article.updatedAt,
    })),
  ]);
}
