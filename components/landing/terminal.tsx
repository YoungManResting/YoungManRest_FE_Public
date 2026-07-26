"use client";

import { useEffect, useRef, useState } from "react";

const PANEL_TABS = ["문제", "출력", "디버그 콘솔", "터미널"];

const COMMAND = "npm run study";

const LINES: { text: string; kind: "dim" | "ok" | "info" }[] = [
  { text: "오늘의 문제를 불러옵니다…", kind: "dim" },
  { text: "BOJ 1920 · 수 찾기 — 이분 탐색", kind: "ok" },
  { text: "BOJ 12865 · 평범한 배낭 — DP", kind: "ok" },
  { text: "BOJ 1260 · DFS와 BFS — 그래프", kind: "ok" },
  { text: "스터디원 4/4 참여 · 다음 모임 D-1 (월 21:00)", kind: "info" },
];

const PREFIX: Record<(typeof LINES)[number]["kind"], string> = {
  dim: "›",
  ok: "✓",
  info: "◆",
};

const COLOR: Record<(typeof LINES)[number]["kind"], string> = {
  dim: "text-code-faint",
  ok: "text-[#73c991]",
  info: "text-syn-const",
};

export function TerminalPanel() {
  const [typed, setTyped] = useState("");
  const [visible, setVisible] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      const skip = window.setTimeout(() => {
        setTyped(COMMAND);
        setVisible(LINES.length);
      }, 0);
      return () => window.clearTimeout(skip);
    }

    let charIndex = 0;
    const typer = window.setInterval(() => {
      charIndex += 1;
      setTyped(COMMAND.slice(0, charIndex));

      if (charIndex >= COMMAND.length) {
        window.clearInterval(typer);
        let lineIndex = 0;
        const revealer = window.setInterval(() => {
          lineIndex += 1;
          setVisible(lineIndex);
          if (lineIndex >= LINES.length) window.clearInterval(revealer);
        }, 380);
        timers.current.push(revealer);
      }
    }, 60);

    timers.current.push(typer);
    const started = timers.current;
    return () => started.forEach((id) => window.clearInterval(id));
  }, []);

  return (
    <div className="flex h-44 shrink-0 flex-col border-t border-code-border bg-code-bg sm:h-48">
      <div className="flex h-8 items-center gap-4 px-4 text-[11px] uppercase tracking-[0.1em]">
        {PANEL_TABS.map((tab, i) => {
          const isActive = i === PANEL_TABS.length - 1;
          return (
            <span
              key={tab}
              className={
                isActive
                  ? "border-b border-code-fg pb-1.5 pt-2 text-code-fg"
                  : "pb-1.5 pt-2 text-code-faint"
              }
            >
              {tab}
            </span>
          );
        })}
        <span className="ml-auto flex items-center gap-2.5 text-code-faint" aria-hidden="true">
          <span className="text-[13px] leading-none">＋</span>
          <span className="text-[13px] leading-none">⌫</span>
          <span className="text-[13px] leading-none">⌄</span>
        </span>
      </div>

      <div className="thin-scroll flex-1 overflow-auto px-4 pb-3 font-mono text-[12.5px] leading-[1.85]">
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-syn-type">jung@쉬었음</span>
          <span className="text-syn-var">~/쉬었음-스터디</span>
          <span className="text-code-faint">%</span>
          <span className="text-code-fg">{typed}</span>
          {visible === 0 && <span className="caret" aria-hidden="true" />}
        </div>

        {LINES.slice(0, visible).map((line) => (
          <div key={line.text} className="flex items-baseline gap-2">
            <span className={`shrink-0 ${COLOR[line.kind]}`}>
              {PREFIX[line.kind]}
            </span>
            <span
              className={
                line.kind === "dim" ? "text-code-faint" : "text-code-dim"
              }
            >
              {line.text}
            </span>
          </div>
        ))}

        {visible === LINES.length && (
          <div className="flex items-baseline gap-1.5">
            <span className="text-code-faint">%</span>
            <span className="caret" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
