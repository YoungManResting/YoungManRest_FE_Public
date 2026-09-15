import { SiteHeader } from "@/components/layout/site-header";
import { StudyShell } from "@/components/study/study-shell";
import { VibeCoachAgentPanel } from "@/components/vibe-coach/vibe-coach-agent-panel";
import { VibeCoachProblem } from "@/components/vibe-coach/vibe-coach-problem";

export default function VibeCoachPage() {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafd] [--color-accent-soft:#0063c1] [--color-code-bg:#ffffff] [--color-code-border:#e4e5e6] [--color-code-panel:#fafafd]">
      <SiteHeader />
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
    </div>
  );
}
