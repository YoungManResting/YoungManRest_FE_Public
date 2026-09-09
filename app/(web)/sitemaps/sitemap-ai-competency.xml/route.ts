import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";

import { createGameSlug, GAMES } from "@/lib/games/ai-competency-games";

const AI_COMPETENCY_ASSESSMENT_PATH = "/ai-%EC%97%AD%EB%9F%89%EA%B2%80%EC%82%AC";

/** AI 역량검사 게임 상세 페이지 sitemap. */
export function GET() {
  return sitemapResponse(
    GAMES.map(({ title }) => ({
      url: `${SITE_ORIGIN}${AI_COMPETENCY_ASSESSMENT_PATH}/${encodeURIComponent(createGameSlug(title))}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  );
}
