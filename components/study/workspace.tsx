"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Group, Panel, Separator } from "react-resizable-panels";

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
import { Explorer } from "./sidebar";
import { CollaborativeSchedule } from "./collaboration";
import { MemberManagement } from "./member-management";
import { SourceCodeCompletion } from "./source-code-completion";
import { SourceCodeMemo } from "./source-code-memo";
import { StudyShell } from "./study-shell";
import mobileStyles from "./study-mobile.module.css";
import type { CurrentUser } from "@/lib/auth/api";
import type {
  CodeExecutionResult,
  SourceCodeAnalysis,
  SourceCodeAnalysisUsage,
  StudyGroupDocument,
  StudyGroupInvitation,
  StudyGroupJoinRequest,
  StudyGroupMember,
  StudyGroupRole,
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

type SourcePanelTab = "memo" | "messages" | "visualization" | "github";

const SOURCE_PANEL_LAYOUT = {
  source: 70,
  memo: 30,
};

export function Workspace({
  studyGroupId,
  studyGroupName,
  currentUserRole,
  isPrivate,
  studyGroupMembers,
  sentInvitations,
  pendingJoinRequests,
  documents,
  initialSourceCodes,
  currentUser,
  initialCurrentWeekStart,
  initialVisualization,
}: {
  studyGroupId: number;
  studyGroupName: string;
  currentUserRole: StudyGroupRole;
  isPrivate: boolean;
  studyGroupMembers: StudyGroupMember[];
  sentInvitations: StudyGroupInvitation[];
  pendingJoinRequests: StudyGroupJoinRequest[];
  documents: StudyGroupDocument[];
  initialSourceCodes: StudySourceCodeSummary[];
  currentUser: CurrentUser | null;
  initialCurrentWeekStart: string;
  initialVisualization?: {
    analysis: SourceCodeAnalysis | undefined;
    sourceCodeId: number;
    usage: SourceCodeAnalysisUsage;
  };
}) {
  const initialSchedule =
    documents.find((document) => document.key === "SCHEDULE")?.content ?? "";
  const [scheduleSource, setScheduleSource] = useState(initialSchedule);
  const [sourceCodes, setSourceCodes] =
    useState<StudySourceCodeSummary[]>(initialSourceCodes);
  const [sourceContents, setSourceContents] = useState<Record<string, string>>(
    {},
  );
  const [updatingLanguageId, setUpdatingLanguageId] = useState<number>();
  const [sourceReplacement, setSourceReplacement] =
    useState<SourceReplacement>();
  const [standardInput, setStandardInput] = useState("");
  const [executionResult, setExecutionResult] =
    useState<CodeExecutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const studyWorkspace = (() =>
    createStudyWorkspace(scheduleSource, sourceCodes, studyGroupMembers))();
  const fileMap = (() =>
      Object.fromEntries(studyWorkspace.files.map((file) => [file.id, file])))();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobilePane, setMobilePane] = useState<"code" | "details" | "terminal">("code");
  const requestedFileId = searchParams.get("file");
  const requestedSourceTab = searchParams.get("tab");
  const activeSourceTab: SourcePanelTab =
    requestedSourceTab === "messages" || requestedSourceTab === "visualization" || requestedSourceTab === "github"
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
  const sourceBreadcrumbs =
    activeFile && isProblemSource(activeFile)
      ? [
          ...activeFile.breadcrumbs.slice(1),
          `Solution.${activeFile.language === "java" ? "java" : "py"}`,
        ]
      : [];

  const openFile = (id: string) => {
      setMobilePane("code");
      if (id === activeId) return;

      const url = new URL(window.location.href);
      url.searchParams.set("file", id);
      router.push(`${url.pathname}${url.search}`);
    };

  const openFiles = (ids: string[]) => {
      if (ids.length > 0) openFile(ids[0]);
    };

  const selectSourceTab = (tab: SourcePanelTab) => {
    const url = new URL(window.location.href);
    if (tab !== "memo") {
      url.searchParams.set("tab", tab);
    } else {
      url.searchParams.delete("tab");
    }
    router.push(`${url.pathname}${url.search}`);
  };

  const refreshSourceCodes = () => {
    void getStudySourceCodes(studyGroupId)
      .then(({ sourceCodes: nextSourceCodes }) => setSourceCodes(nextSourceCodes))
      .catch(() => undefined);
  };

  const updateSourceContent = (id: string, next: string) => {
    setSourceContents((current) =>
      current[id] === next ? current : { ...current, [id]: next },
    );
  };

  const documentByKey = (() =>
      Object.fromEntries(
        documents.map((document) => [
          document.key === "README" ? "readme" : "schedule",
          document,
        ]),
      ) as Record<string, StudyGroupDocument>)();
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
    setMobilePane("terminal");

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
      <StudyShell
        frameContent={false}
        sidebar={
          <Explorer
            activeId={activeId}
            onOpen={openFile}
            onOpenMany={openFiles}
            tree={studyWorkspace.tree}
            files={fileMap}
            showAddProblem={studyWorkspace.problems.length === 0}
            nickname={currentUser?.nickname}
          />
        }
      >
        <div data-mobile-pane={mobilePane} className={`${mobileStyles.sourceWorkspace} flex min-h-0 flex-1 flex-col overflow-hidden md:rounded-md`}>
          {activeFile && isProblemSource(activeFile) && (
            <nav aria-label="코드 작업 영역" className="flex shrink-0 gap-1 border-b border-code-border bg-code-panel p-2 md:hidden">
              {([["code", "코드"], ["details", "메모·리뷰"], ["terminal", "입력·결과"]] as const).map(([pane, label]) => (
                <button
                  key={pane}
                  type="button"
                  aria-pressed={mobilePane === pane}
                  onClick={() => setMobilePane(pane)}
                  className={`min-h-11 min-w-0 flex-1 rounded-lg px-2 text-sm font-medium ${mobilePane === pane ? "bg-code-active text-code-fg" : "text-code-dim hover:bg-code-hover"}`}
                >
                  {label}
                </button>
              ))}
            </nav>
          )}

          {activeFile ? (
            <>
              {activeFile.kind === "members" ? (
                <MemberManagement
                  studyGroupId={studyGroupId}
                  studyGroupName={studyGroupName}
                  studyGroupMembers={studyGroupMembers}
                  sentInvitations={sentInvitations}
                  pendingJoinRequests={pendingJoinRequests}
                  currentUserRole={currentUserRole}
                  isPrivate={isPrivate}
                />
              ) : activeFile.kind === "schedule" ? (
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
                  <Panel id="editor" className="min-h-0">
                    <Group
                      id="study-source-layout"
                      className="min-h-0 flex-1"
                      defaultLayout={SOURCE_PANEL_LAYOUT}
                      orientation="horizontal"
                    >
                      <Panel
                        id="source"
                        className="relative flex min-w-0 flex-col md:overflow-hidden md:rounded-md md:border md:border-code-border md:bg-code-bg"
                      >
                        <header className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-code-border bg-code-panel px-3 py-1 text-[14px] text-code-faint md:min-h-9 md:flex-nowrap md:px-4 md:py-0">
                          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
                            {sourceBreadcrumbs.map((crumb, i) => (
                              <span
                                key={`${crumb}-${i}`}
                                className="flex min-w-0 items-center gap-1.5"
                              >
                                {i > 0 && (
                                  <span className="text-code-line">›</span>
                                )}
                                <span
                                  className={
                                    i === sourceBreadcrumbs.length - 1
                                      ? "truncate font-medium text-code-dim"
                                      : "truncate font-medium"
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
                            studyGroupName={studyGroupName}
                            githubLogin={currentUser?.githubLogin ?? null}
                            repository={currentUser?.repository ?? null}
                            initialVisualization={
                              initialVisualization?.sourceCodeId ===
                              activeFile.sourceCodeId
                                ? initialVisualization
                                : undefined
                            }
                          />
                        </section>
                      </Panel>
                    </Group>
                  </Panel>
                  <Separator className="relative h-2 shrink-0 cursor-row-resize before:absolute before:inset-x-0 before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
                  <Panel
                    id="terminal"
                    defaultSize={220}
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

    </>
  );
}
