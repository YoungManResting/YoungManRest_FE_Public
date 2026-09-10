"use client";

import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

import styles from "@/app/(web)/(study)/study.module.css";
import layout from "./ai-competency-workspace.module.css";
import { AiCompetencyChatComposer } from "./ai-competency-chat-composer";
import { AiCompetencyClearFeed } from "./ai-competency-clear-feed";
import { AiCompetencyNavigation } from "@/components/ai-competency/ai-competency-navigation";
import { useAiCommunity } from "./use-ai-community";

export function AiCompetencyWorkspace({ children }: { children: ReactNode }) {
  const community = useAiCommunity();
  return (
    <div
      data-theme="light"
      className={`${styles.workspace} ${layout.workspace} flex min-h-0 flex-1 flex-col bg-code-panel`}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-panel md:px-2 md:pb-2">
        <Group className="min-h-0 flex-1 overflow-hidden" orientation="vertical">
          <Panel className="min-h-0">
            <Group className="min-h-0 flex-1 overflow-hidden" orientation="horizontal">
              <Panel
                id="ai-competency-sidebar-panel"
                defaultSize={240}
                maxSize={420}
                className="hidden overflow-hidden rounded-md border border-code-border bg-code-panel md:block"
              >
                <aside
                  aria-label="AI 역량검사 탐색"
                  className="size-full overflow-y-auto overscroll-contain text-code-dim"
                >
                  <AiCompetencyNavigation />
                </aside>
              </Panel>
              <Separator className="relative hidden w-2 shrink-0 cursor-col-resize md:block before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
              <Panel className="min-w-0 overflow-hidden">
                <main className="flex size-full min-w-0 flex-col overflow-hidden bg-code-bg md:rounded-md md:border md:border-code-border">
                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:p-6">
                    {children}
                  </div>
                </main>
              </Panel>
            </Group>
          </Panel>
          <Separator className="relative hidden h-2 md:block shrink-0 cursor-row-resize before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
          <Panel id="ai-competency-footer-panel" defaultSize={200} className="hidden min-h-0 md:block">
            <footer
              aria-label="AI 역량검사 푸터 패널"
              className="size-full"
            >
              <Group className="size-full" orientation="horizontal">
                <Panel
                  id="ai-competency-footer-sidebar-panel"
                  defaultSize={300}
                  maxSize={420}
                  className="min-w-0"
                >
                  <aside
                    aria-label="AI 역량검사 푸터 사이드 패널"
                    className="size-full rounded-md border border-code-border bg-code-panel"
                  >
                    <AiCompetencyClearFeed clearEvents={community.clears} />
                  </aside>
                </Panel>
                <Separator className="relative w-2 shrink-0 cursor-col-resize before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
                <Panel id="ai-competency-footer-main-panel" className="min-w-0">
                  <section
                    aria-label="AI 역량검사 푸터 메인 패널"
                    className="relative size-full overflow-hidden rounded-md border border-code-border bg-code-bg"
                  >
                    <AiCompetencyChatComposer community={community} />
                  </section>
                </Panel>
              </Group>
            </footer>
          </Panel>
        </Group>
      </div>
    </div>
  );
}
