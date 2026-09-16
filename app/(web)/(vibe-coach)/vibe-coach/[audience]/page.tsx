import { notFound, redirect } from "next/navigation";

import { getVibeCoachProblems } from "@/lib/vibe-coach/server-api";
import { decodeVibeCoachSegment, vibeCoachProblemHref } from "@/lib/vibe-coach/urls";

export default async function VibeCoachAudiencePage({
  params,
}: PageProps<"/vibe-coach/[audience]">) {
  const { audience } = await params;
  const audienceSlug = decodeVibeCoachSegment(audience);
  if (!audienceSlug) notFound();
  const result = await getVibeCoachProblems(audienceSlug);
  const firstProblem = result?.problems[0];
  if (!result || !firstProblem) notFound();
  redirect(vibeCoachProblemHref(result.audienceSlug, firstProblem));
}
