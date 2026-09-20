import Link from "next/link";

import { StudyScrollArea } from "@/components/study/study-scroll-area";
import type { VibeCoachProblemSummary } from "@/lib/vibe-coach/types";
import { vibeCoachProblemHref } from "@/lib/vibe-coach/urls";

export function VibeCoachSidebar({
  audienceSlug,
  activeProblemId,
  problems,
}: {
  audienceSlug: string;
  activeProblemId: number | null;
  problems: VibeCoachProblemSummary[];
}) {
  return (
    <aside aria-label="바이브코치 문제 목록" className="flex size-full min-w-0 flex-col overflow-hidden">
      <header className="flex min-h-12 shrink-0 items-center border-b border-[#e4e5e6] px-3 text-sm font-semibold text-[#202020]">
        문제 목록
      </header>
      <StudyScrollArea as="nav" className="min-h-0 flex-1 overflow-y-auto py-2">
        {problems.map((problem) => {
          const active = problem.id === activeProblemId;
          return (
            <Link
              key={problem.id}
              href={vibeCoachProblemHref(audienceSlug, problem)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-start gap-2 px-3 py-2 text-sm leading-5 transition-colors ${
                active
                  ? "bg-[#e8f3ff] font-semibold text-[#1b64da]"
                  : "text-[#4e5968] hover:bg-[#f2f4f6] hover:text-[#202020]"
              }`}
            >
              <span className="w-6 shrink-0 text-right tabular-nums">{problem.displayOrder}.</span>
              <span className="min-w-0 break-words">{problem.title}</span>
            </Link>
          );
        })}
      </StudyScrollArea>
    </aside>
  );
}
