import { getVibeCoachAudiences, getVibeCoachProblems } from "@/lib/vibe-coach/server-api";
import { sitemapResponse } from "@/lib/sitemap";
import { SITE_ORIGIN } from "@/lib/site";
import { vibeCoachAudienceHref, vibeCoachProblemHref } from "@/lib/vibe-coach/urls";

export async function GET() {
  const audiences = await getVibeCoachAudiences();
  const audienceResults = await Promise.all(
    (audiences ?? []).map(async (audience) => ({
      audience,
      result: await getVibeCoachProblems(audience.slug),
    })),
  );
  const entries = [
    {
      url: `${SITE_ORIGIN}/vibe-coach`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...audienceResults.flatMap(({ audience, result }) => {
      if (!result?.problems.length) return [];

      return [
        {
          url: `${SITE_ORIGIN}${vibeCoachAudienceHref(audience.slug)}`,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        },
        ...result.problems.map((problem) => ({
          url: `${SITE_ORIGIN}${vibeCoachProblemHref(result.audienceSlug, problem)}`,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ];
    }),
  ];

  return sitemapResponse(entries);
}
