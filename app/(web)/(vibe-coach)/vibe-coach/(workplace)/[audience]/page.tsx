import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VibeCoachWorkspace } from "@/components/vibe-coach/vibe-coach-workspace";
import { VibeCoachAudienceLanding } from "@/components/vibe-coach/vibe-coach-audience-landing";
import { VibeCoachSidebar } from "@/components/vibe-coach/vibe-coach-sidebar";
import { getVibeCoachProblems } from "@/lib/vibe-coach/server-api";
import { decodeVibeCoachSegment } from "@/lib/vibe-coach/urls";

export async function generateMetadata({
  params,
}: PageProps<"/vibe-coach/[audience]">): Promise<Metadata> {
  const { audience } = await params;
  const audienceSlug = decodeVibeCoachSegment(audience);
  if (!audienceSlug) return {};

  const result = await getVibeCoachProblems(audienceSlug);
  if (!result) return {};

  return {
    title: `바이브코치 - ${result.audienceName} - 쉬었음.com`,
  };
}

export default async function VibeCoachAudiencePage({
  params,
}: PageProps<"/vibe-coach/[audience]">) {
  const { audience } = await params;
  const audienceSlug = decodeVibeCoachSegment(audience);
  if (!audienceSlug) notFound();
  const result = await getVibeCoachProblems(audienceSlug);
  if (!result) notFound();

  return (
    <VibeCoachWorkspace key={audienceSlug}
      sidebar={
        <VibeCoachSidebar
          audienceSlug={result.audienceSlug}
          activeProblemId={null}
          problems={result.problems}
        />
      }
    >
      <VibeCoachAudienceLanding
        audienceName={result.audienceName}
        audienceSlug={result.audienceSlug}
        problems={result.problems}
      />
    </VibeCoachWorkspace>
  );
}
