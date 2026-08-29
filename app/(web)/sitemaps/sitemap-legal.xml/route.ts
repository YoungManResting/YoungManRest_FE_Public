import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

const LEGAL_EFFECTIVE_DATE = "2026-08-09";

/** 법정 고지 문서 사이트맵. */
export function GET() {
  return sitemapResponse([
    {
      url: `${SITE_ORIGIN}/terms`,
      lastModified: LEGAL_EFFECTIVE_DATE,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_ORIGIN}/privacy`,
      lastModified: LEGAL_EFFECTIVE_DATE,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ]);
}
