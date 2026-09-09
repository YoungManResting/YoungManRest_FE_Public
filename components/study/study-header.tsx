import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

import { StudyThemeToggle } from "./study-theme-toggle";
import { StudyMobileMenuButton } from "./study-mobile-navigation";

export function StudyHeader({
  brand,
  rightActions,
  studyGroupName,
}: {
  brand?: ReactNode;
  rightActions: ReactNode;
  studyGroupName?: string;
}) {
  return (
    <header className="sticky top-0 z-[2147483647] h-auto min-h-[50px] w-full shrink-0 bg-code-panel font-bold shadow-none [font-synthesis:auto]">
      <div className="relative box-border flex min-h-[50px] w-full items-center justify-between px-4">
        <StudyMobileMenuButton />
        {studyGroupName ? (
          <div className="flex min-w-0 flex-1 items-center">
            <Link
              href="/study"
              aria-label="내 스터디 목록"
              title="내 스터디 목록"
              className="inline-flex min-h-11 min-w-0 items-center gap-2 text-code-fg no-underline transition-colors hover:text-code-fg focus-visible:text-code-fg focus-visible:outline-none md:min-h-9"
            >
              <ChevronLeft
                aria-hidden="true"
                className="hidden size-[18px] shrink-0 md:block"
                strokeWidth={1.8}
              />
              <span className="truncate text-base font-bold leading-tight tracking-normal md:text-lg">
                {studyGroupName}
              </span>
            </Link>
          </div>
        ) : (
          brand
        )}

        <div className="ml-2 inline-flex shrink-0 items-center gap-1">
          <StudyThemeToggle />
          {rightActions}
        </div>
      </div>
    </header>
  );
}
