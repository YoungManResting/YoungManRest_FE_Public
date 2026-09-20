"use client";

import { List, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { VibeCoachResizeHandle } from "./vibe-coach-resize-handle";

import styles from "./vibe-coach-workspace.module.css";

export function VibeCoachWorkspace({
  sidebar,
  coach,
  children,
}: {
  sidebar: ReactNode;
  coach?: ReactNode;
  children: ReactNode;
}) {
  const [view, setView] = useState<"problem" | "coach">("problem");
  const [sidebarWidth, setSidebarWidth] = useState(220);
  const [coachWidth, setCoachWidth] = useState(360);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div
      className={styles.workspace}
      data-view={view}
      style={{ "--sidebar-width": `${sidebarWidth}px`, "--coach-width": `${coachWidth}px` } as CSSProperties}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-[#e4e5e6] bg-white px-3 py-2 xl:hidden">
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          aria-haspopup="dialog"
          className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#333d4b] hover:bg-[#f2f4f6]"
        >
          <List className="size-5" aria-hidden />
          문제 목록
        </button>
        {coach && (
          <div className="ml-auto flex gap-1 rounded-xl bg-[#f2f4f6] p-1 lg:hidden" role="group" aria-label="학습 화면 선택">
            {([["problem", "문제 읽기"], ["coach", "AI 코칭"]] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                aria-controls={`vibe-${value}`}
                onClick={() => setView(value)}
                className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${view === value ? "bg-white text-[#1b64da] shadow-sm" : "text-[#4e5968]"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={styles.panels}>
        <div id="vibe-sidebar" className={styles.sidebar}>{sidebar}</div>
        <VibeCoachResizeHandle
          className={styles.sidebarSeparator}
          panelId="vibe-sidebar"
          label="문제 목록 너비 조절"
          width={sidebarWidth}
          min={180}
          max={320}
          onResize={setSidebarWidth}
        />
        <div id="vibe-problem" className={styles.problem}>{children}</div>
        {coach && (
          <>
            <VibeCoachResizeHandle
              className={styles.coachSeparator}
              panelId="vibe-coach"
              label="AI 코칭 너비 조절"
              width={coachWidth}
              min={300}
              max={520}
              direction={-1}
              onResize={setCoachWidth}
            />
            <div id="vibe-coach" className={styles.coach}>{coach}</div>
          </>
        )}
      </div>
      <dialog
        ref={dialogRef}
        aria-label="바이브코치 문제 목록"
        className={styles.drawer}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="flex h-full w-[min(360px,calc(100%-32px))] flex-col bg-white">
          <div className="flex shrink-0 items-center justify-between border-b border-[#e4e5e6] px-4 py-2">
            <span className="font-semibold">바이브코치</span>
            <button
              type="button"
              aria-label="문제 목록 닫기"
              onClick={() => dialogRef.current?.close()}
              className="flex size-11 items-center justify-center rounded-lg hover:bg-[#f2f4f6]"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div
            className="min-h-0 flex-1"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) dialogRef.current?.close();
            }}
          >
            {sidebar}
          </div>
        </div>
      </dialog>
    </div>
  );
}
