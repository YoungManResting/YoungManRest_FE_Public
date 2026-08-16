import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/site";

/** 약관·개인정보처리방침 문서에 표시되는 시행일. */
const LEGAL_EFFECTIVE_DATE = "2026-08-09";

/** 색인 대상 공개 웹 페이지만 담는 사이트맵. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_ORIGIN,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_ORIGIN}/study`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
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
  ];
}
