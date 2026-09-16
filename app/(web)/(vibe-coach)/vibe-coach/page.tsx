import type { Metadata } from "next";

import { StudyShell } from "@/components/study/study-shell";
import { VibeCoachAgentPanel } from "@/components/vibe-coach/vibe-coach-agent-panel";
import { VibeCoachProblem } from "@/components/vibe-coach/vibe-coach-problem";

export const metadata: Metadata = {
  title: "바이브코치 - AI 활용 능력 기르기 - 쉬었음.com",
};

export default function VibeCoachPage() {
  return (
    <StudyShell
      sidebar={
        <aside aria-label="사이드 패널" className="size-full">
          <div className="flex min-h-9 items-center px-3 text-[12.5px] text-[#202020] hover:bg-[#f2f3f4]">
            1. 손주한테 요리해주기
          </div>
        </aside>
      }
      rightSidebar={<VibeCoachAgentPanel />}
      rightSidebarDefaultSize={400}
    >
      <VibeCoachProblem />
    </StudyShell>
  );
}
