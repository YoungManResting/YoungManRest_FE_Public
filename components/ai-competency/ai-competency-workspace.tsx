"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

import styles from "@/app/(web)/(study)/study.module.css";
import { createGameSlug, GAMES } from "@/lib/games/ai-competency-games";

const AI_COMPETENCY_PATH = "/ai-역량검사";

export function AiCompetencyWorkspace({ children }: { children: ReactNode }) {
  const selectedSegment = useSelectedLayoutSegment();
  const selectedGameSlug = selectedSegment ? decodeURIComponent(selectedSegment) : null;

  return (
    <div
      data-theme="light"
      className={`${styles.workspace} flex min-h-0 flex-1 flex-col bg-code-panel`}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-panel md:px-2 md:pb-2">
        <Group className="min-h-0 flex-1 overflow-hidden" orientation="vertical">
          <Panel className="min-h-0">
            <Group className="min-h-0 flex-1 overflow-hidden" orientation="horizontal">
              <Panel
                defaultSize={240}
                maxSize={420}
                className="hidden overflow-hidden rounded-md border border-code-border bg-code-panel md:block"
              >
                <aside
                  aria-label="AI 역량검사 탐색"
                  className="size-full overflow-y-auto overscroll-contain text-code-dim"
                >
                  <nav aria-label="튜토리얼" className="border-b border-code-border">
                    <Link
                      aria-current={selectedGameSlug === null ? "page" : undefined}
                      href={AI_COMPETENCY_PATH}
                      className={`flex w-full items-center px-3 py-2 text-[14px] font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft ${
                        selectedGameSlug === null
                          ? "bg-code-active text-accent"
                          : "text-code-fg hover:bg-code-hover/60"
                      }`}
                    >
                      튜토리얼
                    </Link>
                  </nav>

                  <h2 className="m-0 px-3 py-2 text-[14px] font-medium text-code-fg">
                    다른 전략게임
                  </h2>
                  <nav aria-label="전략게임 목록">
                    <ul className="m-0 flex list-none flex-col p-0">
                      {GAMES.map(({ title, icon: Icon }) => {
                        const gameSlug = createGameSlug(title);
                        const isCurrentGame = gameSlug === selectedGameSlug;

                        return (
                          <li key={title}>
                            <Link
                              aria-current={isCurrentGame ? "page" : undefined}
                              href={`${AI_COMPETENCY_PATH}/${gameSlug}`}
                              className={`flex w-full items-center gap-2 px-3 py-[3px] text-left text-[14px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft ${
                                isCurrentGame
                                  ? "bg-code-active text-accent"
                                  : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"
                              }`}
                            >
                              <Icon aria-hidden className="size-4 shrink-0" />
                              <span className="truncate">{title}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </aside>
              </Panel>
              <Separator className="relative hidden w-2 shrink-0 cursor-col-resize md:block before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
              <Panel className="min-w-0 overflow-hidden">
                <main className="flex size-full min-w-0 flex-col overflow-hidden bg-code-bg md:rounded-md md:border md:border-code-border">
                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
                    {children}
                  </div>
                </main>
              </Panel>
            </Group>
          </Panel>
          <Separator className="relative h-2 shrink-0 cursor-row-resize before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
          <Panel defaultSize={200} className="min-h-0">
            <footer
              aria-label="AI 역량검사 푸터 패널"
              className="size-full rounded-md border border-code-border bg-code-panel"
            />
          </Panel>
        </Group>
      </div>
    </div>
  );
}
