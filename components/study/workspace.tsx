"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { CheckIcon, GithubIcon } from "@/components/icons";
import { FileKindIcon } from "@/components/file-icon";

import { BottomPanel } from "./bottom-panel";
import { CodeEditor, type CursorPosition } from "./code-editor";
import {
  FILES,
  FILE_MAP,
  INITIAL_ACTIVE_ID,
  INITIAL_SOLVED_IDS,
  INITIAL_TAB_IDS,
  initialGitContents,
  isProblemSource,
  PROBLEM_FOLDER,
} from "./data";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";
import {
  MarkdownEditor,
  MarkdownModeToggle,
  type MarkdownMode,
} from "./markdown-editor";
import { Explorer } from "./sidebar";
import { ScheduleView } from "./schedule-view";

type CodeLanguage = "java" | "python";

const LANGUAGE_LABEL = {
  java: "Java",
  python: "Python",
  markdown: "Markdown",
} as const;

function initialContents() {
  return Object.fromEntries(FILES.map((file) => [file.id, file.content]));
}

/** "완료 ☑" — 문제 폴더의 소스 파일에만 붙는 풀이 완료 체크. */
function SolvedCheckbox({
  fileName,
  checked,
  onChange,
}: {
  fileName: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex h-5 shrink-0 cursor-pointer items-center gap-1.5 rounded border pl-2 pr-1.5 text-[10.5px] font-semibold tracking-wide transition-colors ${
        checked
          ? "border-[#73c991]/50 bg-[#73c991]/10 text-[#73c991]"
          : "border-code-border bg-code-raised text-code-dim hover:border-code-faint hover:text-code-fg"
      }`}
    >
      완료
      <span className="relative flex size-3.5 items-center justify-center">
        <input
          type="checkbox"
          aria-label={`${fileName} 풀이 완료`}
          checked={checked}
          onChange={onChange}
          className={`size-3.5 appearance-none rounded-[3px] border transition-colors ${
            checked
              ? "border-[#73c991] bg-[#73c991]"
              : "border-code-faint bg-transparent"
          }`}
        />
        {checked && (
          <CheckIcon className="pointer-events-none absolute size-2.5 text-code-bg" />
        )}
      </span>
    </label>
  );
}

export function Workspace({ studyGroupName }: { studyGroupName: string }) {
  const [drafts, setDrafts] = useState<Record<string, string>>(initialContents);
  const [saved, setSaved] = useState<Record<string, string>>(initialContents);
  /** Git 원격 스냅샷 — 로컬 저장(`saved`)과 별개로 추적한다. */
  const [gitContents, setGitContents] =
    useState<Record<string, string>>(initialGitContents);
  const [tabIds, setTabIds] = useState<string[]>(INITIAL_TAB_IDS);
  const [activeId, setActiveId] = useState<string>(INITIAL_ACTIVE_ID);
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [markdownMode, setMarkdownMode] = useState<MarkdownMode>("split");
  const [languageOverrides, setLanguageOverrides] = useState<
    Record<string, CodeLanguage>
  >({});
  const [syncMode, setSyncMode] = useState<GitSyncMode | null>(null);
  /** 풀이 완료로 체크한 파일 (목업). */
  const [solvedIds, setSolvedIds] = useState<string[]>(INITIAL_SOLVED_IDS);

  const toggleSolved = useCallback((id: string) => {
    setSolvedIds((prev) =>
      prev.includes(id) ? prev.filter((solved) => solved !== id) : [...prev, id],
    );
  }, []);

  const closeSync = useCallback(() => setSyncMode(null), []);

  const confirmSync = useCallback(() => {
    if (!activeId) return;

    if (syncMode === "push") {
      // 현재 파일의 로컬 내용을 Git에 올린다.
      setGitContents((current) => ({
        ...current,
        [activeId]: drafts[activeId],
      }));
      setSaved((current) => ({ ...current, [activeId]: drafts[activeId] }));
    }

    if (syncMode === "pull") {
      // 현재 파일에 Git 내용을 적용한다.
      setDrafts((current) => ({
        ...current,
        [activeId]: gitContents[activeId],
      }));
      setSaved((current) => ({
        ...current,
        [activeId]: gitContents[activeId],
      }));
    }

    setSyncMode(null);
  }, [activeId, drafts, gitContents, syncMode]);

  const dirtyIds = useMemo(
    () => FILES.map((file) => file.id).filter((id) => drafts[id] !== saved[id]),
    [drafts, saved],
  );

  const activeFile = activeId ? FILE_MAP[activeId] : undefined;
  const editorLanguage = activeFile
    ? (languageOverrides[activeFile.id] ?? activeFile.language)
    : undefined;

  const openFile = useCallback((id: string) => {
    setTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
    setCursor({ line: 1, column: 1 });
  }, []);

  const openFiles = useCallback((ids: string[]) => {
    if (ids.length === 0) return;

    setTabIds((prev) => [
      ...prev,
      ...ids.filter((id) => !prev.includes(id)),
    ]);
    setActiveId(ids[0]);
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
    <div className="flex h-[calc(100dvh-2.5rem)] min-h-[540px] w-full flex-col overflow-hidden bg-code-bg">
      <div className="flex min-h-0 flex-1">
        <Explorer
          studyGroupName={studyGroupName}
          activeId={activeId}
          dirtyIds={dirtyIds}
          onOpen={openFile}
          onOpenMany={openFiles}
        />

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
                    <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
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
          </div>

          {activeFile ? (
            <>
              {/* breadcrumbs */}
              <div className="flex h-7 shrink-0 items-center gap-1.5 overflow-hidden px-4 font-mono text-[11.5px] text-code-faint">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                  {activeFile.breadcrumbs.map((crumb, i) => (
                    <span key={`${crumb}-${i}`} className="flex items-center gap-1.5">
                      {i > 0 && <span className="text-code-line">›</span>}
                      {crumb === PROBLEM_FOLDER ? (
                        <a
                          href="https://swexpertacademy.com/main/main.do"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-code-faint underline-offset-2 transition-colors hover:text-accent-soft"
                        >
                          {crumb}
                        </a>
                      ) : (
                        <span
                          className={
                            i === activeFile.breadcrumbs.length - 1
                              ? "text-code-dim"
                              : ""
                          }
                        >
                          {i === 0 ? studyGroupName : crumb}
                        </span>
                      )}
                    </span>
                  ))}

                  {activeFile.kind === "schedule" ? null : activeFile.language ===
                    "markdown" ? (
                    <MarkdownModeToggle
                      mode={markdownMode}
                      onChange={setMarkdownMode}
                    />
                  ) : (
                    <>
                      <label className="shrink-0">
                        <span className="sr-only">
                          {activeFile.name} 편집 언어
                        </span>
                        <select
                          aria-label={`${activeFile.name} 편집 언어`}
                          value={editorLanguage}
                          onChange={(event) =>
                            setLanguageOverrides((prev) => ({
                              ...prev,
                              [activeFile.id]: event.target
                                .value as CodeLanguage,
                            }))
                          }
                          className="h-5 rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim outline-none transition-colors hover:border-code-faint hover:text-code-fg focus:border-accent"
                        >
                          <option value="java">JAVA</option>
                          <option value="python">PYTHON</option>
                        </select>
                      </label>

                      {isProblemSource(activeFile) && (
                        <SolvedCheckbox
                          fileName={activeFile.name}
                          checked={solvedIds.includes(activeFile.id)}
                          onChange={() => toggleSolved(activeFile.id)}
                        />
                      )}
                    </>
                  )}
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSyncMode("push")}
                    className="flex h-5 items-center gap-1 rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                  >
                    <GithubIcon className="size-3" />
                    Git에 저장하기
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncMode("pull")}
                    className="flex h-5 items-center gap-1 rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                  >
                    <GithubIcon className="size-3" />
                    Git에서 불러오기
                  </button>
                </div>
              </div>

              {activeFile.kind === "schedule" ? (
                <ScheduleView
                  value={drafts[activeFile.id]}
                  onChange={updateActive}
                />
              ) : activeFile.language === "markdown" ? (
                <MarkdownEditor
                  value={drafts[activeFile.id]}
                  mode={markdownMode}
                  onChange={updateActive}
                  onCursorChange={setCursor}
                  fileName={activeFile.name}
                />
              ) : (
                <CodeEditor
                  value={drafts[activeFile.id]}
                  language={editorLanguage ?? activeFile.language}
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
        {activeFile?.kind !== "schedule" && (
          <>
            <span className="hidden md:inline">
              Ln {cursor.line}, Col {cursor.column}
            </span>
            <span className="hidden lg:inline">Spaces: 4</span>
          </>
        )}
        <span className="hidden lg:inline">UTF-8</span>
        {editorLanguage && (
          <span className="hidden sm:inline">
            {LANGUAGE_LABEL[editorLanguage]}
          </span>
        )}
      </div>

      <GitSyncModal
        open={syncMode !== null}
        mode={syncMode ?? "push"}
        fileId={activeId}
        local={drafts}
        remote={gitContents}
        onConfirm={confirmSync}
        onClose={closeSync}
      />
    </div>
  );
}
