import {
  BellIcon,
  BranchIcon,
  CheckIcon,
  ChevronIcon,
  ErrorIcon,
  WarnIcon,
} from "@/components/icons";

/* ------------------------------------------------------------------ */
/* status bar                                                          */
/* ------------------------------------------------------------------ */

/** `section`을 넘기면 현재 보고 있는 섹션을 상태 바에 표시한다. */
export function StatusBar({ section }: { section?: string }) {
  return (
    <div className="flex h-[26px] shrink-0 items-center gap-3 border-t border-code-border bg-code-panel pr-3 text-[11.5px] text-code-dim">
      <span className="flex h-full items-center gap-1.5 bg-accent px-2.5 font-medium text-white">
        쉬었음.com
      </span>
      <span className="flex items-center gap-1.5">
        <BranchIcon className="size-3.5" />
        main*
      </span>
      <span className="flex items-center gap-1.5">
        <ErrorIcon className="size-3.5" />0
        <WarnIcon className="ml-1.5 size-3.5" />0
      </span>
      {section && (
        <span className="hidden items-center gap-1 sm:flex">
          <ChevronIcon className="size-3 rotate-90 text-code-faint" />
          <span className="truncate">{section}</span>
        </span>
      )}
      <span className="ml-auto hidden items-center gap-1.5 text-[#73c991] sm:flex">
        <CheckIcon className="size-3.5" />
        오늘의 문제 3/3
      </span>
      <span className="hidden md:inline">Ln 16, Col 32</span>
      <span className="hidden lg:inline">Spaces: 2</span>
      <span className="hidden lg:inline">UTF-8</span>
      <span className="hidden sm:inline">TypeScript</span>
      <BellIcon className="size-3.5" />
    </div>
  );
}
