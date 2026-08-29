import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

/** 공개 라이브 세션 진입 페이지 사이트맵. */
export function GET() {
  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/live`,
      changeFrequency: "weekly",
      priority: 0.5,
    },
  ]);
}
