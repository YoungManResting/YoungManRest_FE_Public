"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

import { formatStudyGroupName } from "@/lib/study-group";

export function StudyHeader({
  brand,
  rightActions,
}: {
  brand: ReactNode;
  rightActions: ReactNode;
}) {
  const { studyGroup } = useParams<{ studyGroup?: string }>();
  const studyGroupName = studyGroup
    ? formatStudyGroupName(studyGroup)
    : null;

  return (
    <header className="sticky top-0 z-[2147483647] h-auto min-h-[52px] w-full bg-code-panel font-bold shadow-none [font-synthesis:auto]">
      <div className="relative box-border flex min-h-[52px] w-full items-center justify-between px-4">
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

        {!studyGroupName && rightActions}
      </div>
    </header>
  );
}
