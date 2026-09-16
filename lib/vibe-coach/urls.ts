import type { VibeCoachProblemSummary } from "@/lib/vibe-coach/types";

export function decodeVibeCoachSegment(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export function vibeCoachAudienceHref(audienceSlug: string) {
  return `/vibe-coach/${encodeURIComponent(audienceSlug)}`;
}

export function vibeCoachProblemHref(
  audienceSlug: string,
  problem: Pick<VibeCoachProblemSummary, "id" | "slug">,
) {
  return `/vibe-coach/${encodeURIComponent(audienceSlug)}/${encodeURIComponent(`${problem.slug}-${problem.id}`)}`;
}

export function parseProblemPath(value: string): { id: number; slug: string } | null {
  const match = /^(.*)-(\d+)$/.exec(value);
  if (!match) return null;
  const id = Number(match[2]);
  if (!Number.isSafeInteger(id) || id < 1 || !match[1]) return null;
  return { id, slug: match[1] };
}
