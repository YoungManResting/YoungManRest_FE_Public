"use client";

import { useState } from "react";

export function BottomPanel() {
  const [open, setOpen] = useState(true);

  return (
    <div
      className={`flex shrink-0 flex-col border-t border-code-border bg-code-bg ${
        open ? "h-52 sm:h-56" : "h-8"
      }`}
    >
      <div className="flex h-8 shrink-0 items-center gap-4 px-4 text-[11px] uppercase tracking-[0.1em]">
        <button
          type="button"
          aria-pressed={open}
          onClick={() => setOpen(true)}
          className={`pb-1.5 pt-2 transition-colors ${
            open
              ? "border-b border-code-fg text-code-fg"
              : "text-code-faint hover:text-code-dim"
          }`}
        >
          실행 결과
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="ml-auto px-1 text-[13px] leading-none text-code-faint transition-colors hover:text-code-fg"
        >
          <span aria-hidden="true">{open ? "⌄" : "⌃"}</span>
          <span className="sr-only">패널 {open ? "접기" : "펼치기"}</span>
        </button>
      </div>

      {open && <div className="min-h-0 flex-1" />}
    </div>
  );
}
