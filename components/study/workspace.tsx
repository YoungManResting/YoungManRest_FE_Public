"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { BranchIcon, CheckIcon, ErrorIcon, WarnIcon } from "@/components/icons";

import { BottomPanel } from "./bottom-panel";
import { CodeEditor, type CursorPosition } from "./code-editor";
import {
  FILES,
  FILE_MAP,
  INITIAL_ACTIVE_ID,
  INITIAL_TAB_IDS,
  KIND_META,
} from "./data";
import { MarkdownEditor } from "./markdown-editor";
import { Explorer } from "./sidebar";

const LANGUAGE_LABEL = {
  typescript: "TypeScript",
  markdown: "Markdown",
  json: "JSON",
} as const;

function initialContents() {
  return Object.fromEntries(FILES.map((file) => [file.id, file.content]));
}

export function Workspace() {
  const [drafts, setDrafts] = useState<Record<string, string>>(initialContents);
  const [saved, setSaved] = useState<Record<string, string>>(initialContents);
  const [tabIds, setTabIds] = useState<string[]>(INITIAL_TAB_IDS);
  const [activeId, setActiveId] = useState<string>(INITIAL_ACTIVE_ID);
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });

  const dirtyIds = useMemo(
    () => FILES.map((file) => file.id).filter((id) => drafts[id] !== saved[id]),
    [drafts, saved],
  );

  const activeFile = activeId ? FILE_MAP[activeId] : undefined;

  const openFile = useCallback((id: string) => {
    setTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
    setCursor({ line: 1, column: 1 });
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      const index = tabIds.indexOf(id);
      const next = tabIds.filter((tabId) => tabId !== id);

      setTabIds(next);
      setActiveId((current) =>
        current === id ? (next[index] ?? next[index - 1] ?? "") : current,
      );
    },
    [tabIds],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        setSaved(drafts);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drafts]);

  const updateActive = (next: string) => {
    if (!activeId) return;
    setDrafts((prev) => ({ ...prev, [activeId]: next }));
  };

  return (
    <div className="flex h-[calc(100dvh-2rem)] min-h-[540px] w-full flex-col overflow-hidden bg-code-bg">
      <div className="flex min-h-0 flex-1">
        <Explorer activeId={activeId} dirtyIds={dirtyIds} onOpen={openFile} />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* mobile file switcher — the explorer is desktop only */}
          <div className="thin-scroll flex shrink-0 gap-1.5 overflow-x-auto border-b border-code-border bg-code-panel px-2 py-1.5 md:hidden">
            {FILES.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => openFile(file.id)}
                className={`shrink-0 rounded-md border px-2 py-1 text-[11.5px] transition-colors ${
                  file.id === activeId
                    ? "border-accent/60 bg-accent/15 text-code-fg"
                    : "border-code-border text-code-dim"
                }`}
              >
                {file.name}
              </button>
            ))}
          </div>

          {/* editor tabs */}
          <div
            role="group"
            aria-label="편집기 탭"
            className="thin-scroll flex h-9 shrink-0 items-stretch overflow-x-auto border-b border-code-border bg-code-panel"
          >
            {tabIds.map((id) => {
              const file = FILE_MAP[id];
              const meta = KIND_META[file.kind];
              const isActive = id === activeId;
              const isDirty = dirtyIds.includes(id);

              return (
                <div
                  key={id}
                  className={`flex shrink-0 items-center border-r border-code-border pr-2 transition-colors ${
                    isActive
                      ? "border-t border-t-accent bg-code-bg text-code-fg"
                      : "text-code-faint hover:bg-code-bg/60 hover:text-code-dim"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(id)}
                    aria-pressed={isActive}
                    className="flex items-center gap-2 py-1.5 pl-3.5 pr-2 text-[12.5px]"
                  >
                    <span
                      className={`font-mono text-[9px] font-bold ${meta.color}`}
                    >
                      {meta.label}
                    </span>
                    <span className={isActive ? "italic" : ""}>{file.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => closeTab(id)}
                    className="flex size-5 items-center justify-center rounded text-[13px] leading-none transition-colors hover:bg-white/10"
                  >
                    <span aria-hidden="true">{isDirty ? "●" : "×"}</span>
                    <span className="sr-only">{file.name} 탭 닫기</span>
                  </button>
                </div>
              );
            })}
            <span className="ml-auto hidden shrink-0 items-center px-3 font-mono text-[11px] text-code-faint lg:flex">
              ⌘K 로 문제 검색
            </span>
          </div>

          {activeFile ? (
            <>
              {/* breadcrumbs */}
              <div className="flex h-7 shrink-0 items-center gap-1.5 overflow-hidden px-4 font-mono text-[11.5px] text-code-faint">
                {activeFile.breadcrumbs.map((crumb, i) => (
                  <span key={crumb} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-code-line">›</span>}
                    <span
                      className={
                        i === activeFile.breadcrumbs.length - 1
                          ? "text-code-dim"
                          : ""
                      }
                    >
                      {crumb}
                    </span>
                  </span>
                ))}
              </div>

              {activeFile.language === "markdown" ? (
                <MarkdownEditor
                  value={drafts[activeFile.id]}
                  onChange={updateActive}
                  onCursorChange={setCursor}
                  fileName={activeFile.name}
                />
              ) : (
                <CodeEditor
                  value={drafts[activeFile.id]}
                  language={activeFile.language}
                  onChange={updateActive}
                  onCursorChange={setCursor}
                  label={`${activeFile.name} 코드 편집기`}
                />
              )}
            </>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 bg-code-bg text-center">
              <p className="font-mono text-[13px] text-code-faint">
                열린 편집기가 없습니다
              </p>
              <p className="text-[12.5px] text-code-line">
                왼쪽 탐색기에서 파일을 선택해 편집을 시작하세요
              </p>
            </div>
          )}

          <BottomPanel />
        </div>
      </div>

      {/* status bar */}
      <div className="flex h-[26px] shrink-0 items-center gap-3 border-t border-code-border bg-code-panel pr-3 text-[11.5px] text-code-dim">
        <span className="flex h-full items-center bg-accent px-2.5 font-medium text-white">
          쉬었음.com
        </span>
        <span className="flex items-center gap-1.5">
          <BranchIcon className="size-3.5" />
          main{dirtyIds.length > 0 ? "*" : ""}
        </span>
        <span className="flex items-center gap-1.5">
          <ErrorIcon className="size-3.5" />0
          <WarnIcon className="ml-1.5 size-3.5" />0
        </span>
        <span className="ml-auto hidden items-center gap-1.5 sm:flex">
          {dirtyIds.length > 0 ? (
            <span className="text-[#e2c08d]">
              저장하지 않은 변경 {dirtyIds.length}개
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[#73c991]">
              <CheckIcon className="size-3.5" />
              모두 저장됨
            </span>
          )}
        </span>
        <span className="hidden md:inline">
          Ln {cursor.line}, Col {cursor.column}
        </span>
        <span className="hidden lg:inline">Spaces: 2</span>
        <span className="hidden lg:inline">UTF-8</span>
        {activeFile && (
          <span className="hidden sm:inline">
            {LANGUAGE_LABEL[activeFile.language]}
          </span>
        )}
      </div>
    </div>
  );
}
