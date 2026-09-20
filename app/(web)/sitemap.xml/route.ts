import { sitemapIndexResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { WHAT_IS_LOCALES } from "@/lib/what-is/locales";

const SITEMAP_PATHS = [
  "/sitemaps/sitemap-landing.xml",
  "/sitemaps/sitemap-ai-competency.xml",
  "/sitemaps/sitemap-vibe-coach.xml",
  "/sitemaps/sitemap-study.xml",
  "/sitemaps/sitemap-community.xml",
  ...Object.keys(WHAT_IS_LOCALES).map(locale => `/sitemaps/sitemap-what-is-${locale}.xml`),
  "/sitemaps/sitemap-legal.xml",
];

/** 공개 기능별 사이트맵을 연결하는 루트 사이트맵 인덱스. */
export function GET() {
  return sitemapIndexResponse(SITEMAP_PATHS.map((path) => `${SITE_ORIGIN}${path}`));
}
