import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function WhatIsBreadcrumb({ currentTitle }: { currentTitle: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="m-0 flex list-none items-center p-0 text-base">
        <li className="inline-flex shrink-0 items-center whitespace-nowrap">
          <Link
            href="/"
            className="text-[rgba(3,24,50,0.56)] no-underline transition-colors hover:text-[#3182f6]"
          >
            &#54856;
          </Link>
          <ChevronRight
            aria-hidden="true"
            className="mx-1 size-4 text-[rgba(3,24,50,0.36)]"
          />
        </li>
        <li className="shrink-0 whitespace-nowrap">
          <Link
            href="/what-is"
            className="text-[#1a1f29] no-underline transition-colors hover:text-[#3182f6]"
          >
            What Is
          </Link>
        </li>
        <li className="inline-flex min-w-0 items-center">
          <ChevronRight
            aria-hidden="true"
            className="mx-1 size-4 shrink-0 text-[rgba(3,24,50,0.36)]"
          />
          <span aria-current="page" className="truncate text-[#1a1f29]">
            {currentTitle}
          </span>
        </li>
      </ol>
    </nav>
  );
}
