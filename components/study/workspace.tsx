"use client";

import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Group, Panel, Separator } from "react-resizable-panels";

import { GithubIcon } from "@/components/ui/icons";
import { ApiError } from "@/lib/api-client";
import { codeExecutionPayloadError } from "@/lib/study/code-execution";
import {
  executeStudyCode,
  getStudySourceCodes,
  updateStudySourceCodeLanguage,
} from "@/lib/study/api";

import { BottomPanel } from "./bottom-panel";
import {
  createStudyWorkspace,
  isProblemSource,
  isSourceTemplate,
  sourceTemplate,
  type CodeLanguage,
} from "@/lib/study/workspace";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";
import { Explorer } from "./sidebar";
import { CollaborativeSchedule } from "./collaboration";
import { SourceCodeCompletion } from "./source-code-completion";
import { SourceCodeMemo } from "./source-code-memo";
import { StudyShell } from "./study-shell";
import type { CurrentUser } from "@/lib/auth/api";
import type {
  CodeExecutionResult,
  StudyGroupDocument,
  StudyGroupMember,
  StudySourceCodeSummary,
} from "@/lib/study/types";

function EditorLoading() {
  return <div className="min-h-0 min-w-0 flex-1 bg-code-bg" />;
}

const CodeEditor = dynamic(
  () =>
    import("./code-editor").then((module) => module.CollaborativeCodeEditor),
  { ssr: false, loading: EditorLoading },
);

const CollaborativeMarkdownEditor = dynamic(
  () =>
    import("./rich-markdown-editor").then(
      (module) => module.CollaborativeMarkdownEditor,
    ),
  { ssr: false, loading: EditorLoading },
);

type SourceReplacement = {
  fileId: string;
  value: string;
};

type SourcePanelTab = "memo" | "messages" | "visualization";

const SOURCE_PANEL_LAYOUT = {
  source: 70,
  memo: 30,
};

function subscribeToHeaderActions() {
  return () => {};
}

export function Workspace({
  studyGroupId,
  studyGroupName,
  isOwner,
  studyGroupMembers,
  documents,
  initialSourceCodes,
  currentUser,
  initialCurrentWeekStart,
}: {
  studyGroupId: number;
  studyGroupName: string;
  isOwner: boolean;
  studyGroupMembers: StudyGroupMember[];
  documents: StudyGroupDocument[];
  initialSourceCodes: StudySourceCodeSummary[];
  currentUser: CurrentUser | null;
  initialCurrentWeekStart: string;
}) {
  const initialSchedule =
    documents.find((document) => document.key === "SCHEDULE")?.content ?? "";
  const [scheduleSource, setScheduleSource] = useState(initialSchedule);
  const [sourceCodes, setSourceCodes] =
    useState<StudySourceCodeSummary[]>(initialSourceCodes);
  const [sourceContents, setSourceContents] = useState<Record<string, string>>(
    {},
  );
  const [gitContents, setGitContents] = useState<Record<string, string>>({});
  const [updatingLanguageId, setUpdatingLanguageId] = useState<number>();
  const [syncMode, setSyncMode] = useState<GitSyncMode | null>(null);
  const [sourceReplacement, setSourceReplacement] =
    useState<SourceReplacement>();
  const [standardInput, setStandardInput] = useState("");
  const [executionResult, setExecutionResult] =
    useState<CodeExecutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const headerActionsTarget = useSyncExternalStore(
    subscribeToHeaderActions,
    () => document.getElementById("study-source-actions"),
    () => null,
  );
  const studyWorkspace = useMemo(
    () => createStudyWorkspace(scheduleSource, sourceCodes),
    [scheduleSource, sourceCodes],
  );
  const fileMap = useMemo(
    () =>
      Object.fromEntries(studyWorkspace.files.map((file) => [file.id, file])),
    [studyWorkspace.files],
  );
  const searchParams = useSearchParams();
  const requestedFileId = searchParams.get("file");
  const requestedSourceTab = searchParams.get("tab");
  const activeSourceTab: SourcePanelTab =
    requestedSourceTab === "messages" || requestedSourceTab === "visualization"
      ? requestedSourceTab
      : "memo";
  const activeId =
    requestedFileId && fileMap[requestedFileId]
      ? requestedFileId
      : studyWorkspace.initialActiveId;

  const activeFile = activeId ? fileMap[activeId] : undefined;
  const hasActiveSourceContent = Boolean(
    activeFile && Object.hasOwn(sourceContents, activeFile.id),
  );
  const canEditActiveSource = Boolean(
    activeFile?.ownerUserId && activeFile.ownerUserId === currentUser?.userId,
  );
  const sourceHeaderActions =
    activeFile && isProblemSource(activeFile) && canEditActiveSource ? (
      <div className="flex shrink-0 items-center gap-1.5 font-sans">
        <button
          type="button"
          onClick={() => setSyncMode("push")}
          disabled={!hasActiveSourceContent}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GithubIcon className="size-4" />
          Git에 저장하기
        </button>
        <button
          type="button"
          onClick={() => setSyncMode("pull")}
          disabled={!hasActiveSourceContent}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GithubIcon className="size-4" />
          Git에서 불러오기
        </button>
      </div>
    ) : null;
  const sourceBreadcrumbs =
    activeFile && isProblemSource(activeFile)
      ? [
          ...activeFile.breadcrumbs.slice(1),
          `Solution.${activeFile.language === "java" ? "java" : "py"}`,
        ]
      : [];
  const modalLocalContents = useMemo(
    () =>
      Object.fromEntries(
        studyWorkspace.files
          .filter(isProblemSource)
          .map((file) => [file.id, sourceContents[file.id] ?? file.content]),
      ),
    [sourceContents, studyWorkspace.files],
  );
  const modalGitContents = useMemo(
    () =>
      Object.fromEntries(
        studyWorkspace.files
          .filter(isProblemSource)
          .map((file) => [file.id, gitContents[file.id] ?? file.content]),
      ),
    [gitContents, studyWorkspace.files],
  );

  const openFile = useCallback(
    (id: string) => {
      if (id === activeId) return;

      const url = new URL(window.location.href);
      url.searchParams.set("file", id);
      window.history.pushState(null, "", url);
    },
    [activeId],
  );

  const openFiles = useCallback(
    (ids: string[]) => {
      if (ids.length > 0) openFile(ids[0]);
    },
    [openFile],
  );

  const selectSourceTab = useCallback((tab: SourcePanelTab) => {
    const url = new URL(window.location.href);
    if (tab !== "memo") {
      url.searchParams.set("tab", tab);
    } else {
      url.searchParams.delete("tab");
    }
    window.history.pushState(null, "", url);
  }, []);

  const refreshSourceCodes = useCallback(() => {
    void getStudySourceCodes(studyGroupId)
      .then(({ sourceCodes: nextSourceCodes }) => setSourceCodes(nextSourceCodes))
      .catch(() => undefined);
  }, [studyGroupId]);

  const updateSourceContent = useCallback((id: string, next: string) => {
    setGitContents((current) =>
      Object.hasOwn(current, id) ? current : { ...current, [id]: next },
    );
    setSourceContents((current) =>
      current[id] === next ? current : { ...current, [id]: next },
    );
  }, []);

  const confirmSync = useCallback(() => {
    if (!activeFile || !isProblemSource(activeFile)) return;

    if (syncMode === "push") {
      setGitContents((current) => ({
        ...current,
        [activeFile.id]: sourceContents[activeFile.id] ?? activeFile.content,
      }));
    } else if (syncMode === "pull" && canEditActiveSource) {
      setSourceReplacement({
        fileId: activeFile.id,
        value: gitContents[activeFile.id] ?? activeFile.content,
      });
    }

    setSyncMode(null);
  }, [activeFile, canEditActiveSource, gitContents, sourceContents, syncMode]);

  const documentByKey = useMemo(
    () =>
      Object.fromEntries(
        documents.map((document) => [
          document.key === "README" ? "readme" : "schedule",
          document,
        ]),
      ) as Record<string, StudyGroupDocument>,
    [documents],
  );
  const collaborationUser =
    currentUser?.userId && currentUser.nickname
      ? { userId: currentUser.userId, nickname: currentUser.nickname }
      : null;
  const changeLanguage = async (language: CodeLanguage) => {
    if (
      !activeFile?.sourceCodeId ||
      !canEditActiveSource ||
      !hasActiveSourceContent
    ) {
      return;
    }
    if (activeFile.language === language) return;

    const sourceCodeId = activeFile.sourceCodeId;
    const fileId = activeFile.id;
    const currentContent = sourceContents[fileId] ?? activeFile.content;
    const nextLanguage = language === "java" ? "JAVA" : "PYTHON";

    setUpdatingLanguageId(sourceCodeId);
    try {
      await updateStudySourceCodeLanguage(
        studyGroupId,
        sourceCodeId,
        nextLanguage,
      );
      setSourceCodes((current) =>
        current.map((sourceCode) =>
          sourceCode.sourceCodeId === sourceCodeId
            ? { ...sourceCode, language: nextLanguage }
            : sourceCode,
        ),
      );
      if (isSourceTemplate(currentContent)) {
        setSourceReplacement({
          fileId,
          value: sourceTemplate(language),
        });
      }
    } catch {
      setExecutionError(
        "언어를 변경하지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      setUpdatingLanguageId(undefined);
    }
  };

  async function executeCode() {
    if (!activeFile || !isProblemSource(activeFile)) return;

    const sourceCode = sourceContents[activeFile.id] ?? activeFile.content;
    const payloadError = codeExecutionPayloadError({ sourceCode, standardInput });
    if (payloadError) {
      setExecutionResult(null);
      setExecutionError(payloadError);
      return;
    }

    setIsExecuting(true);
    setExecutionResult(null);
    setExecutionError(null);

    try {
      const result = await executeStudyCode(studyGroupId, {
        language: activeFile.language === "java" ? "JAVA" : "PYTHON",
        sourceCode,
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
  }

  return (
    <>
      {headerActionsTarget && sourceHeaderActions
        ? createPortal(sourceHeaderActions, headerActionsTarget)
        : null}
      <StudyShell
        frameContent={false}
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
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:rounded-md">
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

          {activeFile ? (
            <>
              {activeFile.kind === "schedule" ? (
                documentByKey.schedule && collaborationUser ? (
                  <CollaborativeSchedule
                    studyGroupId={studyGroupId}
                    documentId={documentByKey.schedule.documentId}
                    initialValue={documentByKey.schedule.content}
                    onChange={setScheduleSource}
                    onSourceCodesSynced={refreshSourceCodes}
                    initialCurrentWeekStart={initialCurrentWeekStart}
                    studyGroupName={studyGroupName}
                    user={collaborationUser}
                  />
                ) : (
                  <div className="flex flex-1 items-center justify-center text-code-faint">
                    일정을 불러오지 못했습니다.
                  </div>
                )
              ) : activeFile.language === "markdown" ? (
                activeFile.id === "readme" &&
                documentByKey.readme &&
                collaborationUser ? (
                  <CollaborativeMarkdownEditor
                    key={activeFile.id}
                    studyGroupId={studyGroupId}
                    documentId={documentByKey.readme.documentId}
                    fileName={activeFile.name}
                    initialValue={documentByKey.readme.content}
                    user={collaborationUser}
                    onChange={() => undefined}
                  />
                ) : (
                  <div className="flex flex-1 items-center justify-center text-code-faint">
                    README를 불러오지 못했습니다.
                  </div>
                )
              ) : collaborationUser && activeFile.sourceCodeId ? (
                <Group
                  id="study-source-workspace-layout"
                  className="min-h-0 flex-1"
                  orientation="vertical"
                >
                  <Panel id="editor" minSize={240} className="min-h-0">
                    <Group
                      id="study-source-layout"
                      className="min-h-0 flex-1"
                      defaultLayout={SOURCE_PANEL_LAYOUT}
                      orientation="horizontal"
                    >
                      <Panel
                        id="source"
                        minSize={240}
                        className="relative flex min-w-0 flex-col md:overflow-hidden md:rounded-md md:border md:border-code-border md:bg-code-bg"
                      >
                        <header className="flex min-h-9 shrink-0 items-center gap-2 border-b border-code-border bg-code-panel px-4 font-mono text-[14px] text-code-faint">
                          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                            {sourceBreadcrumbs.map((crumb, i) => (
                              <span
                                key={`${crumb}-${i}`}
                                className="flex items-center gap-1.5"
                              >
                                {i > 0 && (
                                  <span className="text-code-line">›</span>
                                )}
                                <span
                                  className={
                                    i === sourceBreadcrumbs.length - 1
                                      ? "text-code-dim"
                                      : ""
                                  }
                                >
                                  {crumb}
                                </span>
                              </span>
                            ))}
                            {canEditActiveSource && (
                              <button
                                type="button"
                                onClick={() =>
                                  void changeLanguage(
                                    activeFile.language === "java"
                                      ? "python"
                                      : "java",
                                  )
                                }
                                disabled={
                                  !hasActiveSourceContent ||
                                  updatingLanguageId === activeFile.sourceCodeId
                                }
                                className="inline-flex h-7 shrink-0 items-center justify-center rounded-full border border-code-border bg-code-raised px-3 font-sans text-[12px] font-semibold text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                언어변경
                              </button>
                            )}
                          </div>
                          <SourceCodeCompletion
                            studyGroupId={studyGroupId}
                            sourceCodeId={activeFile.sourceCodeId}
                            completed={activeFile.completed ?? false}
                            editable={canEditActiveSource}
                            onCompletedChange={(completed) =>
                              setSourceCodes((current) =>
                                current.map((sourceCode) =>
                                  sourceCode.sourceCodeId ===
                                  activeFile.sourceCodeId
                                    ? { ...sourceCode, completed }
                                    : sourceCode,
                                ),
                              )
                            }
                          />
                        </header>
                        <div className="flex min-h-0 min-w-0 flex-1">
                          <CodeEditor
                            key={activeFile.id}
                            studyGroupId={studyGroupId}
                            sourceCodeId={activeFile.sourceCodeId}
                            initialValue={
                              sourceContents[activeFile.id] ??
                              activeFile.content
                            }
                            language={activeFile.language}
                            editable={canEditActiveSource}
                            user={collaborationUser}
                            replacement={
                              sourceReplacement?.fileId === activeFile.id
                                ? sourceReplacement
                                : undefined
                            }
                            onReplacementApplied={() =>
                              setSourceReplacement(undefined)
                            }
                            onChange={(next) =>
                              updateSourceContent(activeFile.id, next)
                            }
                            label={`${activeFile.name} 코드 편집기`}
                          />
                        </div>
                        {canEditActiveSource && (
                          <button
                            type="button"
                            onClick={executeCode}
                            disabled={isExecuting || !hasActiveSourceContent}
                            className="absolute bottom-3 right-4 z-10 inline-flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-accent px-4 text-[12px] font-semibold leading-5 text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isExecuting ? "실행 중..." : "코드실행"}
                          </button>
                        )}
                      </Panel>
                      <Separator className="relative w-2 shrink-0 cursor-col-resize before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
                      <Panel
                        id="memo"
                        minSize={240}
                        className="flex min-w-0 md:overflow-hidden md:rounded-md md:border md:border-code-border md:bg-code-bg"
                      >
                        <section
                          aria-label="소스코드 메모"
                          className="flex min-h-0 flex-1 flex-col bg-code-bg"
                        >
                          <SourceCodeMemo
                            key={activeFile.id}
                            studyGroupId={studyGroupId}
                            sourceCodeId={activeFile.sourceCodeId}
                            editable={canEditActiveSource}
                            activeTab={activeSourceTab}
                            onActiveTabChange={selectSourceTab}
                            user={collaborationUser}
                            sourceCode={
                              sourceContents[activeFile.id] ?? activeFile.content
                            }
                            language={activeFile.language}
                            fileName={activeFile.name}
                          />
                        </section>
                      </Panel>
                    </Group>
                  </Panel>
                  <Separator className="relative h-2 shrink-0 cursor-row-resize before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
                  <Panel
                    id="terminal"
                    defaultSize={220}
                    minSize={160}
                    className="min-h-0"
                  >
                    <BottomPanel
                      standardInput={standardInput}
                      result={executionResult}
                      error={executionError}
                      isRunning={isExecuting}
                      onStandardInputChange={setStandardInput}
                    />
                  </Panel>
                </Group>
              ) : (
                <div className="flex flex-1 items-center justify-center text-code-faint">
                  소스코드를 불러오지 못했습니다.
                </div>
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
        </div>
      </StudyShell>

      <GitSyncModal
        open={syncMode !== null}
        mode={syncMode ?? "push"}
        fileId={activeId}
        fileName={activeFile?.name}
        local={modalLocalContents}
        remote={modalGitContents}
        onConfirm={confirmSync}
        onClose={() => setSyncMode(null)}
      />
    </>
  );
}
