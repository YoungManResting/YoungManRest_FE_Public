"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { createGameSlug, GAMES } from "@/lib/games/ai-competency-games";

const AI_COMPETENCY_PATH = "/ai-역량검사";

export function AiCompetencyNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = decodeURIComponent(usePathname());
  const selectedGameSlug = pathname.slice(AI_COMPETENCY_PATH.length).split("/").filter(Boolean)[0] ?? null;

  return (
    <>
      <nav aria-label="튜토리얼" className="border-b border-code-border">
        <Link
          aria-current={selectedGameSlug === null ? "page" : undefined}
          onClick={onNavigate}
          href={AI_COMPETENCY_PATH}
          className={`flex min-h-11 w-full items-center px-3 py-2 md:min-h-0 text-[14px] font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft ${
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
                  onClick={onNavigate}
                  href={`${AI_COMPETENCY_PATH}/${gameSlug}`}
                  className={`flex min-h-11 w-full items-center gap-2 px-3 py-2 md:min-h-0 md:py-[3px] text-left text-[14px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft ${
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
    </>
  );
}
