"use client";

import { useState } from "react";
import { CodeIntro, CodeReadme, CodeSchedule } from "./code-samples";

const TABS = [
  { id: "intro", name: "쉬었음.ts", kind: "TS", tint: "text-[#519aba]" },
  { id: "schedule", name: "일정.tsx", kind: "TSX", tint: "text-[#519aba]" },
  { id: "readme", name: "README.md", kind: "MD", tint: "text-[#519aba]" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const BREADCRUMBS: Record<TabId, string[]> = {
  intro: ["쉬었음-스터디", "쉬었음.ts", "우리스터디"],
  schedule: ["쉬었음-스터디", "일정", "일정.tsx", "주간일정"],
  readme: ["쉬었음-스터디", "README.md"],
};

/** Decorative minimap column, like VS Code's. */
function Minimap() {
  const rows = [
    92, 40, 0, 74, 58, 30, 0, 86, 66, 48, 70, 52, 34, 0, 44, 62, 28, 0, 80, 36,
  ];

  return (
    <div
      aria-hidden="true"
      className="hidden w-[52px] shrink-0 flex-col gap-[6px] border-l border-code-border/70 bg-code-bg px-2 py-3 xl:flex"
    >
      {rows.map((w, i) => (
        <span
          key={i}
          className="h-[3px] rounded-full bg-code-fg/25"
          style={{ width: `${w}%` }}
        />
      ))}
    </div>
  );
}

export function Editor() {
  const [active, setActive] = useState<TabId>("intro");

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-code-bg">
      {/* tab bar */}
      <div
        role="group"
        aria-label="편집기 탭"
        className="flex h-9 shrink-0 items-stretch border-b border-code-border bg-code-panel"
      >
        {TABS.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(tab.id)}
              className={`group flex items-center gap-2 border-r border-code-border px-3.5 text-[12.5px] transition-colors ${
                isActive
                  ? "border-t border-t-accent bg-code-bg text-code-fg"
                  : "text-code-faint hover:bg-code-bg/60 hover:text-code-dim"
              }`}
            >
              <span className={`font-mono text-[9px] font-bold ${tab.tint}`}>
                {tab.kind}
              </span>
              <span className={isActive ? "italic" : ""}>{tab.name}</span>
              <span
                aria-hidden="true"
                className={`ml-1 text-[13px] leading-none ${
                  isActive ? "text-code-faint" : "text-transparent"
                }`}
              >
                ×
              </span>
            </button>
          );
        })}
        <div className="ml-auto hidden items-center gap-3 px-3 text-code-faint sm:flex">
          <span className="text-[11px]">⌘K 로 문제 검색</span>
        </div>
      </div>

      {/* breadcrumbs */}
      <div className="flex h-7 shrink-0 items-center gap-1.5 overflow-hidden px-4 font-mono text-[11.5px] text-code-faint">
        {BREADCRUMBS[active].map((crumb, i) => (
          <span key={crumb} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-code-line">›</span>}
            <span className={i === BREADCRUMBS[active].length - 1 ? "text-code-dim" : ""}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* code + minimap */}
      <div className="flex min-h-0 flex-1">
        <div className="thin-scroll min-w-0 flex-1 overflow-auto px-3 pb-6 pt-2 sm:px-5">
          {active === "intro" && <CodeIntro />}
          {active === "schedule" && <CodeSchedule />}
          {active === "readme" && <CodeReadme />}
        </div>
        <Minimap />
      </div>
    </div>
  );
}
