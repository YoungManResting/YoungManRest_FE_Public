import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { StudyShell } from "@/components/study/study-shell";
import { VibeCoachAgentPanel } from "@/components/vibe-coach/vibe-coach-agent-panel";
import { VibeCoachProblem } from "@/components/vibe-coach/vibe-coach-problem";
import { VibeCoachSidebar } from "@/components/vibe-coach/vibe-coach-sidebar";
import { getVibeCoachProblem, getVibeCoachProblems } from "@/lib/vibe-coach/server-api";
import {
  decodeVibeCoachSegment,
  parseProblemPath,
  vibeCoachProblemHref,
} from "@/lib/vibe-coach/urls";

async function loadPage(params: Promise<{ audience: string; problem: string }>) {
  const { audience, problem: problemPath } = await params;
  const audienceSlug = decodeVibeCoachSegment(audience);
  const decodedProblemPath = decodeVibeCoachSegment(problemPath);
  if (!audienceSlug || !decodedProblemPath) return null;
  const parsed = parseProblemPath(decodedProblemPath);
  if (!parsed) return null;
  const [list, problem] = await Promise.all([
    getVibeCoachProblems(audienceSlug),
    getVibeCoachProblem(audienceSlug, parsed.id),
  ]);
  if (!list || !problem) return null;
  return { list, problem, requestedSlug: parsed.slug };
}

export async function generateMetadata({
  params,
}: PageProps<"/vibe-coach/[audience]/[problem]">): Promise<Metadata> {
  const data = await loadPage(params);
  if (!data) return {};
  const canonical = vibeCoachProblemHref(data.list.audienceSlug, data.problem);
  return {
    title: `${data.problem.title} - 바이브코치 - 쉬었음.com`,
    description: data.problem.learningObjective,
    alternates: { canonical },
  };
}

export default async function VibeCoachProblemPage({
  params,
}: PageProps<"/vibe-coach/[audience]/[problem]">) {
  const data = await loadPage(params);
  if (!data) notFound();

  const canonical = vibeCoachProblemHref(data.list.audienceSlug, data.problem);
  if (data.requestedSlug !== data.problem.slug) redirect(canonical);

  return (
    <StudyShell
      sidebar={
        <VibeCoachSidebar
          audienceSlug={data.list.audienceSlug}
          activeProblemId={data.problem.id}
          problems={data.list.problems}
        />
      }
      rightSidebar={<VibeCoachAgentPanel key={data.problem.id} problemId={data.problem.id} />}
      rightSidebarDefaultSize={400}
    >
      <div className="flex size-full min-h-0 flex-col">
        <div className="min-h-0 flex-1">
          <VibeCoachProblem problem={data.problem} />
        </div>
        <div className="h-[42%] min-h-64 shrink-0 border-t border-[#e4e5e6] bg-white md:hidden">
          <VibeCoachAgentPanel problemId={data.problem.id} />
        </div>
      </div>
    </StudyShell>
  );
}
