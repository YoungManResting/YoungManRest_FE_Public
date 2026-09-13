"use client";

import { CalendarCheck, CalendarDays, Info, List, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TODO_INTRO_PATH = "/todolist";
const TODO_CALENDAR_PATH = "/todolist/calendar";
const TODO_HISTORY_PATH = "/todolist/history";
const TODO_GOAL_PATH = "/todolist/goal";
const TODO_TODAY_PATH = "/todolist/today";

const ITEMS = [
  { href: TODO_INTRO_PATH, icon: Info, label: "소개" },
  { href: TODO_CALENDAR_PATH, icon: CalendarDays, label: "캘린더" },
  { href: TODO_HISTORY_PATH, icon: List, label: "목록" },
  { href: TODO_GOAL_PATH, icon: Star, label: "목표" },
  { href: TODO_TODAY_PATH, icon: CalendarCheck, label: "오늘" },
] as const;

export function TodoListNavigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Todo 탐색">
      <ul className="m-0 flex list-none flex-col p-0">
        {ITEMS.map(({ href, icon: Icon, label }) => {
          const isCurrent =
            href === TODO_INTRO_PATH
              ? pathname === TODO_INTRO_PATH
              : href === TODO_CALENDAR_PATH
              ? pathname === TODO_CALENDAR_PATH
              : href === TODO_HISTORY_PATH
                ? pathname.startsWith(TODO_HISTORY_PATH)
                : href === TODO_GOAL_PATH
                  ? pathname === TODO_GOAL_PATH
                  : pathname === TODO_TODAY_PATH;

          return (
            <li key={href}>
              <Link
                aria-current={isCurrent ? "page" : undefined}
                href={href}
                onClick={onNavigate}
                className={`flex min-h-11 w-full items-center gap-2 px-3 py-2 text-left text-[14px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft md:min-h-0 md:py-[3px] ${
                  isCurrent
                    ? "bg-code-active text-accent"
                    : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"
                }`}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
