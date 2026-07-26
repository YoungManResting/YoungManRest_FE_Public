"use client";

import { useState } from "react";

import { FileKindIcon, type FileKind } from "@/components/file-icon";

import { CodeIntro, CodeReadme, CodeSchedule } from "./code-samples";

type TabId = "intro" | "schedule" | "readme";

const TABS: { id: TabId; name: string; kind: FileKind }[] = [
  { id: "intro", name: "Study.java", kind: "java" },
  { id: "schedule", name: "schedule.py", kind: "py" },
  { id: "readme", name: "README.md", kind: "md" },
];

const BREADCRUMBS: Record<TabId, string[]> = {
  intro: ["쉬었음-스터디", "자바", "Study.java", "main"],
  schedule: ["쉬었음-스터디", "파이썬", "schedule.py", "weekly"],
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
              <FileKindIcon kind={tab.kind} className="size-4 shrink-0" />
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
