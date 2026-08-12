"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { File, X } from "lucide-react";
import Image from "next/image";

import { CheckIcon, GithubIcon } from "@/components/icons";
import { FileKindIcon } from "@/components/file-icon";
import {
  ApiError,
  executeStudyCode,
  type CodeExecutionResult,
} from "@/lib/api";

import { BottomPanel } from "./bottom-panel";
import {
  createInitialStudyWorkspace,
  createStudyWorkspace,
  initialGitContents,
  isProblemSource,
} from "./data";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";
import { Explorer } from "./sidebar";
import { ScheduleView } from "./schedule-view";
import { StudyShell } from "./study-shell";
import type { StudyGroupMember } from "@/lib/study-group-api";

function EditorLoading() {
  return <div className="min-h-0 min-w-0 flex-1 bg-code-bg" />;
}

const CodeEditor = dynamic(
  () => import("./code-editor").then((module) => module.CodeEditor),
  { ssr: false, loading: EditorLoading },
);

const RichMarkdownEditor = dynamic(
  () =>
    import("./rich-markdown-editor").then(
      (module) => module.RichMarkdownEditor,
    ),
  { ssr: false, loading: EditorLoading },
);

type CodeLanguage = "java" | "python";

function initialContents(
  files: ReturnType<typeof createStudyWorkspace>["files"],
) {
  return Object.fromEntries(files.map((file) => [file.id, file.content]));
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

export function Workspace({
  studyGroupId,
  studyGroupName,
  isOwner,
  studyGroupMembers,
}: {
  studyGroupId: number;
  studyGroupName: string;
  isOwner: boolean;
  studyGroupMembers: StudyGroupMember[];
}) {
  const initialWorkspace = useMemo(
    () => createInitialStudyWorkspace(studyGroupMembers),
    [studyGroupMembers],
  );
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    initialContents(initialWorkspace.files),
  );
  /** Git 원격 스냅샷. */
  const [gitContents, setGitContents] =
    useState<Record<string, string>>(() =>
      initialGitContents(initialWorkspace.files),
    );
  const [tabIds, setTabIds] = useState<string[]>(
    initialWorkspace.initialTabIds,
  );
  const [activeId, setActiveId] = useState<string>(
    initialWorkspace.initialActiveId,
  );
  const [languageOverrides, setLanguageOverrides] = useState<
    Record<string, CodeLanguage>
  >({});
  const [syncMode, setSyncMode] = useState<GitSyncMode | null>(null);
  const [isAgentChatOpen, setIsAgentChatOpen] = useState(false);
  const [isResultPanelOpen, setIsResultPanelOpen] = useState(true);
  const [standardInput, setStandardInput] = useState("");
  const [executionResult, setExecutionResult] =
    useState<CodeExecutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  /** 풀이 완료로 체크한 파일 (목업). */
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const studyWorkspace = useMemo(
    () => createStudyWorkspace(drafts.schedule ?? "", studyGroupMembers),
    [drafts.schedule, studyGroupMembers],
  );
  const fileMap = useMemo(
    () =>
      Object.fromEntries(studyWorkspace.files.map((file) => [file.id, file])),
    [studyWorkspace.files],
  );

  const contentOf = useCallback(
    (contents: Record<string, string>, id: string) =>
      contents[id] ?? fileMap[id]?.content ?? "",
    [fileMap],
  );

  const toggleSolved = useCallback((id: string) => {
    setSolvedIds((prev) =>
      prev.includes(id)
        ? prev.filter((solved) => solved !== id)
        : [...prev, id],
    );
  }, []);

  const closeSync = useCallback(() => setSyncMode(null), []);

  const confirmSync = useCallback(() => {
    if (!activeId) return;

    if (syncMode === "push") {
      // 현재 파일의 로컬 내용을 Git에 올린다.
      setGitContents((current) => ({
        ...current,
        [activeId]: contentOf(drafts, activeId),
      }));
    }

    if (syncMode === "pull") {
      // 현재 파일에 Git 내용을 적용한다.
      setDrafts((current) => ({
        ...current,
        [activeId]: contentOf(gitContents, activeId),
      }));
    }

    setSyncMode(null);
  }, [activeId, contentOf, drafts, gitContents, syncMode]);

  const modalLocalContents = useMemo(
    () =>
      Object.fromEntries(
        studyWorkspace.files.map((file) => [
          file.id,
          contentOf(drafts, file.id),
        ]),
      ),
    [contentOf, drafts, studyWorkspace.files],
  );
  const modalGitContents = useMemo(
    () =>
      Object.fromEntries(
        studyWorkspace.files.map((file) => [
          file.id,
          contentOf(gitContents, file.id),
        ]),
      ),
    [contentOf, gitContents, studyWorkspace.files],
  );

  const activeFile = activeId ? fileMap[activeId] : undefined;
  const editorLanguage = activeFile
    ? (languageOverrides[activeFile.id] ?? activeFile.language)
    : undefined;

  const openFile = useCallback((id: string) => {
    setTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveId(id);
  }, []);

  const openFiles = useCallback((ids: string[]) => {
    if (ids.length === 0) return;

    setTabIds((prev) => [...prev, ...ids.filter((id) => !prev.includes(id))]);
    setActiveId(ids[0]);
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

  const updateActive = (next: string) => {
    if (!activeId) return;
    setDrafts((prev) => ({ ...prev, [activeId]: next }));
  };

  const executeCode = async () => {
    if (!activeFile || !isProblemSource(activeFile) || !editorLanguage) return;

    setIsResultPanelOpen(true);
    setIsExecuting(true);
    setExecutionResult(null);
    setExecutionError(null);

    try {
      const result = await executeStudyCode(studyGroupId, {
        language: editorLanguage === "java" ? "JAVA" : "PYTHON",
        sourceCode: contentOf(drafts, activeFile.id),
        standardInput,
      });
      setExecutionResult(result);
    } catch (caughtError) {
      setExecutionError(
        caughtError instanceof ApiError && caughtError.status === 429
          ? "현재 다른 코드를 실행 중입니다. 잠시 후 다시 시도해주세요."
          : "코드를 실행하지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <>
      <StudyShell
        sidebar={
          <Explorer
            activeId={activeId}
            onOpen={openFile}
            onOpenMany={openFiles}
            studyGroupId={studyGroupId}
            studyGroupName={studyGroupName}
            isOwner={isOwner}
            studyGroupMembers={studyGroupMembers}
            tree={studyWorkspace.tree}
            files={fileMap}
          />
        }
      >
        {/* mobile file switcher — the explorer is desktop only */}
        <div className="thin-scroll flex shrink-0 gap-1.5 overflow-x-auto border-b border-code-border bg-code-panel px-2 py-1.5 md:hidden">
          {studyWorkspace.files.map((file) => (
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
            const file = fileMap[id];
            if (!file) return null;
            const isActive = id === activeId;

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
                  {isProblemSource(file) ? (
                    <File aria-hidden="true" className="size-4 shrink-0" />
                  ) : (
                    <FileKindIcon kind={file.kind} className="size-4 shrink-0" />
                  )}
                  <span>{file.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => closeTab(id)}
                  className="flex size-5 items-center justify-center rounded text-[13px] leading-none transition-colors hover:bg-white/10"
                >
                  <span aria-hidden="true">×</span>
                  <span className="sr-only">{file.name} 탭 닫기</span>
                </button>
              </div>
            );
          })}
        </div>

        {activeFile ? (
          <>
            {activeFile.kind !== "schedule" && (
              <div className="relative flex min-h-9 shrink-0 items-center gap-1.5 px-4 font-mono text-[11.5px] text-code-faint">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                {activeFile.breadcrumbs.map((crumb, i) => (
                  <span
                    key={`${crumb}-${i}`}
                    className="flex items-center gap-1.5"
                  >
                    {i > 0 && <span className="text-code-line">›</span>}
                    <span
                      className={
                        i === activeFile.breadcrumbs.length - 1
                          ? "text-code-dim"
                          : ""
                      }
                    >
                      {i === 0 ? studyGroupName : crumb}
                    </span>
                  </span>
                ))}

                {isProblemSource(activeFile) && (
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
                            [activeFile.id]: event.target.value as CodeLanguage,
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

                    {isProblemSource(activeFile) && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSyncMode("push")}
                          className="flex h-5 shrink-0 items-center gap-1 rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                        >
                          <GithubIcon className="size-3" />
                          Git에 저장하기
                        </button>
                        <button
                          type="button"
                          onClick={() => setSyncMode("pull")}
                          className="flex h-5 shrink-0 items-center gap-1 rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                        >
                          <GithubIcon className="size-3" />
                          Git에서 불러오기
                        </button>
                        <button
                          type="button"
                          aria-expanded={isAgentChatOpen}
                          onClick={() => setIsAgentChatOpen((open) => !open)}
                          className="flex h-5 shrink-0 items-center rounded border border-code-border bg-code-raised px-2 text-[10.5px] font-semibold tracking-wide text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                        >
                          댓글
                        </button>
                      </>
                    )}
                  </>
                )}
                </div>

                {isProblemSource(activeFile) && (
                  <div className="ml-auto shrink-0">
                    <button
                      type="button"
                      onClick={executeCode}
                      disabled={isExecuting}
                      className="relative inline-flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#3182f6] px-3 py-1.5 text-sm font-semibold leading-4 text-white"
                    >
                      {isExecuting ? "실행 중..." : "코드실행"}
                    </button>
                  </div>
                )}

                {isProblemSource(activeFile) && isAgentChatOpen && (
                  <section
                    aria-label="ㄹ 에이전트 채팅"
                    className="absolute left-4 top-full z-20 mt-1 w-[min(420px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-code-border bg-code-panel shadow-[0_12px_32px_rgba(0,0,0,0.32)]"
                  >
                    <header className="flex h-10 items-center justify-between px-4">
                      <h2 className="text-[13px] font-semibold text-code-fg">
                        ㄹ agents
                      </h2>
                      <button
                        type="button"
                        aria-label="채팅 닫기"
                        onClick={() => setIsAgentChatOpen(false)}
                        className="flex size-6 items-center justify-center rounded text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </header>
                    <div className="thin-scroll flex h-[260px] flex-col gap-3 overflow-y-auto px-4 py-3">
                      <div className="flex justify-end">
                        <p className="max-w-[78%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3 py-2 text-[12px] leading-5 text-white">
                          ㅏㅏ
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-code-border bg-code-bg">
                          <Image
                            src="/images/brand/rested-header-logo.svg"
                            alt="쉬었음 에이전트"
                            width={16}
                            height={16}
                            className="h-4 w-4"
                          />
                        </span>
                        <p className="max-w-[78%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-code-raised px-3 py-2 text-[12px] leading-5 text-code-fg">
                          일정과 관련된 내용을 함께 확인해볼게요. 현재는 채팅 화면 목업입니다.
                        </p>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            )}

            {activeFile.kind === "schedule" ? (
              <ScheduleView
                value={contentOf(drafts, activeFile.id)}
                onChange={updateActive}
                studyGroupName={studyGroupName}
              />
            ) : activeFile.language === "markdown" ? (
              <RichMarkdownEditor
                key={activeFile.id}
                value={contentOf(drafts, activeFile.id)}
                fileName={activeFile.name}
                onChange={updateActive}
              />
            ) : (
              <CodeEditor
                value={contentOf(drafts, activeFile.id)}
                language={editorLanguage ?? activeFile.language}
                onChange={updateActive}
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

        {activeFile && isProblemSource(activeFile) && (
          <BottomPanel
            open={isResultPanelOpen}
            standardInput={standardInput}
            result={executionResult}
            error={executionError}
            isRunning={isExecuting}
            onOpenChange={setIsResultPanelOpen}
            onStandardInputChange={setStandardInput}
          />
        )}
      </StudyShell>

      <GitSyncModal
        open={syncMode !== null}
        mode={syncMode ?? "push"}
        fileId={activeId}
        fileName={activeFile?.name}
        local={modalLocalContents}
        remote={modalGitContents}
        onConfirm={confirmSync}
        onClose={closeSync}
      />
    </>
  );
}
