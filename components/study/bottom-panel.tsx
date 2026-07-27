"use client";

import { useState } from "react";

const OUTPUT_LINES = [
  "[review] 지원 → 이분탐색.ts 코멘트 2개",
  "[review] 현우 → DP-배낭.ts 승인",
  "[schedule] 금요일 회고 노트 템플릿 생성됨",
];

export function BottomPanel() {
  const [open, setOpen] = useState(true);

  return (
    <div
      className={`flex shrink-0 flex-col border-t border-code-border bg-code-bg ${
        open ? "h-44 sm:h-48" : "h-8"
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
          출력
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

      {open && (
        <div className="thin-scroll min-h-0 flex-1 overflow-auto px-4 pb-3">
          <div className="pt-1 font-mono text-[12px] leading-[1.9] text-code-dim">
            {OUTPUT_LINES.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
