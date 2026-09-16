import { getVibeCoachProblems } from "@/lib/vibe-coach/server-api";
import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { vibeCoachProblemHref } from "@/lib/vibe-coach/urls";

const UNIVERSITY_AUDIENCE = "대학생";

export async function GET() {
  const result = await getVibeCoachProblems(UNIVERSITY_AUDIENCE);
  const entries = result?.problems.map((problem) => ({
    url: `${SITE_ORIGIN}${vibeCoachProblemHref(result.audienceSlug, problem)}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })) ?? [];
  return sitemapResponse(entries);
}
