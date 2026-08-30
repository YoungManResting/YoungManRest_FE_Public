import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function StudyHeader({
  brand,
  rightActions,
  studyGroupName,
}: {
  brand: ReactNode;
  rightActions: ReactNode;
  studyGroupName?: string;
}) {
  return (
    <header className="sticky top-0 z-[2147483647] h-auto min-h-[50px] w-full shrink-0 bg-code-panel font-bold shadow-none [font-synthesis:auto]">
      <div className="relative box-border flex min-h-[50px] w-full items-center justify-between px-3">
        {studyGroupName ? (
          <div className="flex min-w-0 flex-1 items-center">
            <Link
              href="/study"
              aria-label="내 스터디 목록"
              title="내 스터디 목록"
              className="inline-flex min-h-9 min-w-0 items-center gap-2 whitespace-nowrap text-code-fg no-underline transition-colors hover:text-code-fg focus-visible:text-code-fg focus-visible:outline-none"
            >
              <ChevronLeft
                aria-hidden="true"
                className="size-[18px] shrink-0"
                strokeWidth={1.8}
              />
              <span className="text-lg font-bold leading-none tracking-normal">
                {studyGroupName}
              </span>
            </Link>
          </div>
        ) : (
          brand
        )}

        {studyGroupName ? (
          <div
            id="study-source-actions"
            className="thin-scroll flex min-w-0 shrink overflow-x-auto py-1"
          />
        ) : (
          rightActions
        )}
      </div>
    </header>
  );
}
