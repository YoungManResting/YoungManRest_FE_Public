import { Sparkles } from "lucide-react";

import { VibeCoachChatComposer } from "./vibe-coach-chat-composer";

/** AI 프롬프트를 작성하는 우측 보조 패널. */
export function VibeCoachAgentPanel({ problemId }: { problemId: number }) {
  return (
    <aside
      aria-label="AI 에이전트"
      className="flex size-full min-w-0 flex-col overflow-hidden"
    >
      <header className="flex min-h-12 shrink-0 items-center gap-2 border-b border-[#e4e5e6] px-4">
        <Sparkles className="size-4 text-[#3182f6]" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-[#202020]">AI 에이전트</h2>
      </header>
      <VibeCoachChatComposer problemId={problemId} />
    </aside>
  );
}
