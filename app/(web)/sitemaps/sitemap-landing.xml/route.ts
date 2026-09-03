import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

/** 서비스 랜딩 페이지 사이트맵. */
export function GET() {
  return sitemapResponse([
    {
      url: SITE_ORIGIN,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_ORIGIN}/mandalart`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_ORIGIN}/portfolio`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_ORIGIN}/ai-%EC%97%AD%EB%9F%89%EA%B2%80%EC%82%AC`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ]);
}
