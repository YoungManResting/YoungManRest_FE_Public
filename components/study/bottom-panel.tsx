"use client";

import { useState } from "react";

import { CheckIcon } from "@/components/icons";

import { TODAY_PROBLEMS } from "./data";

const TABS = ["문제", "터미널", "출력"] as const;

type Tab = (typeof TABS)[number];

const TERMINAL_LINES = [
  { prefix: "%", text: "npm run study", tone: "text-code-fg" },
  { prefix: "›", text: "오늘의 문제 3개를 불러왔습니다.", tone: "text-code-faint" },
  { prefix: "✓", text: "이분탐색.ts 테스트 12/12 통과", tone: "text-[#73c991]" },
  { prefix: "◆", text: "다음 모임 D-1 · 월 21:00", tone: "text-syn-const" },
];

const OUTPUT_LINES = [
  "[review] 지원 → 이분탐색.ts 코멘트 2개",
  "[review] 현우 → DP-배낭.ts 승인",
  "[schedule] 금요일 회고 노트 템플릿 생성됨",
];

export function BottomPanel() {
  const [tab, setTab] = useState<Tab>("문제");
  const [open, setOpen] = useState(true);
  const [done, setDone] = useState<string[]>(
    TODAY_PROBLEMS.filter((problem) => problem.done).map((problem) => problem.id),
  );

  const toggle = (id: string) =>
    setDone((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );

  return (
    <div
      className={`flex shrink-0 flex-col border-t border-code-border bg-code-bg ${
        open ? "h-44 sm:h-48" : "h-8"
      }`}
    >
      <div className="flex h-8 shrink-0 items-center gap-4 px-4 text-[11px] uppercase tracking-[0.1em]">
        {TABS.map((item) => {
          const isActive = item === tab && open;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setTab(item);
                setOpen(true);
              }}
              className={`pb-1.5 pt-2 transition-colors ${
                isActive
                  ? "border-b border-code-fg text-code-fg"
                  : "text-code-faint hover:text-code-dim"
              }`}
            >
              {item}
            </button>
          );
        })}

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
          {tab === "문제" && (
            <ul className="space-y-1.5 pt-1">
              {TODAY_PROBLEMS.map((problem) => {
                const isDone = done.includes(problem.id);
                return (
                  <li key={problem.id}>
                    <button
                      type="button"
                      onClick={() => toggle(problem.id)}
                      aria-pressed={isDone}
                      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-code-hover/60"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-[15px] shrink-0 items-center justify-center rounded-[4px] border ${
                          isDone
                            ? "border-[#73c991]/60 bg-[#73c991]/15 text-[#73c991]"
                            : "border-code-line/70"
                        }`}
                      >
                        {isDone && <CheckIcon className="size-2.5" />}
                      </span>
                      <span
                        className={`text-[12.5px] ${
                          isDone ? "text-code-faint line-through" : "text-code-fg"
                        }`}
                      >
                        {problem.title}
                      </span>
                      <span className="ml-auto shrink-0 rounded border border-code-border px-1.5 py-0.5 font-mono text-[10.5px] text-code-dim">
                        {problem.tag}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {tab === "터미널" && (
            <div className="pt-1 font-mono text-[12.5px] leading-[1.85]">
              <div className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-syn-type">jung@쉬었음</span>
                <span className="text-syn-var">~/쉬었음-스터디</span>
              </div>
              {TERMINAL_LINES.map((line) => (
                <div key={line.text} className="flex items-baseline gap-2">
                  <span className={`shrink-0 ${line.tone}`}>{line.prefix}</span>
                  <span className="text-code-dim">{line.text}</span>
                </div>
              ))}
              <div className="flex items-baseline gap-1.5">
                <span className="text-code-faint">%</span>
                <span className="caret" aria-hidden="true" />
              </div>
            </div>
          )}

          {tab === "출력" && (
            <div className="pt-1 font-mono text-[12px] leading-[1.9] text-code-dim">
              {OUTPUT_LINES.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
