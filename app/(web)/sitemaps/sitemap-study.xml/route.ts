import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

/** 공개 스터디 목록 페이지 사이트맵. */
export function GET() {
  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/study`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ]);
}
