"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { File } from "lucide-react";

import { GithubIcon } from "@/components/ui/icons";
import { FileKindIcon } from "@/components/ui/file-icon";
import { ApiError } from "@/lib/api-client";
import {
  executeStudyCode,
  syncStudySourceCodes,
  updateStudySourceCodeLanguage,
} from "@/lib/study/api";

import { BottomPanel } from "./bottom-panel";
import {
  createStudyWorkspace,
  isProblemSource,
  isSourceTemplate,
  sourceProblems,
  sourceTemplate,
  type CodeLanguage,
} from "@/lib/study/workspace";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";
import { Explorer } from "./sidebar";
import { CollaborativeSchedule } from "./collaboration";
import { StudyShell } from "./study-shell";
import type { CurrentUser } from "@/lib/auth/api";
import type {
  CodeExecutionResult,
  StudyGroupDocument,
  StudyGroupMember,
  StudySourceCode,
} from "@/lib/study/types";

function EditorLoading() {
  return <div className="min-h-0 min-w-0 flex-1 bg-code-bg" />;
}

const CodeEditor = dynamic(
  () =>
    import("./code-editor").then(
      (module) => module.CollaborativeCodeEditor,
    ),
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

export function Workspace({
  studyGroupId,
  studyGroupName,
  isOwner,
  studyGroupMembers,
  documents,
  initialSourceCodes,
  currentUser,
}: {
  studyGroupId: number;
  studyGroupName: string;
  isOwner: boolean;
  studyGroupMembers: StudyGroupMember[];
  documents: StudyGroupDocument[];
  initialSourceCodes: StudySourceCode[];
  currentUser: CurrentUser | null;
}) {
  const initialSchedule =
    documents.find((document) => document.key === "SCHEDULE")?.content ?? "";
  const [scheduleSource, setScheduleSource] = useState(initialSchedule);
  const [sourceCodes, setSourceCodes] =
    useState<StudySourceCode[]>(initialSourceCodes);
  const [sourceContents, setSourceContents] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialSourceCodes.map((sourceCode) => [
          `source-${sourceCode.sourceCodeId}`,
          sourceCode.content,
        ]),
      ),
  );
  const [gitContents, setGitContents] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialSourceCodes.map((sourceCode) => [
        `source-${sourceCode.sourceCodeId}`,
        sourceCode.content,
      ]),
    ),
  );
  const initialWorkspace = useMemo(
    () => createStudyWorkspace(initialSchedule, initialSourceCodes),
    [initialSchedule, initialSourceCodes],
  );
  const [tabIds, setTabIds] = useState<string[]>(
    initialWorkspace.initialTabIds,
  );
  const [activeId, setActiveId] = useState<string>(
    initialWorkspace.initialActiveId,
  );
  const [updatingLanguageId, setUpdatingLanguageId] = useState<number>();
  const [syncMode, setSyncMode] = useState<GitSyncMode | null>(null);
  const [sourceReplacement, setSourceReplacement] =
    useState<SourceReplacement>();
  const [standardInput, setStandardInput] = useState("");
  const [executionResult, setExecutionResult] =
    useState<CodeExecutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const studyWorkspace = useMemo(
    () => createStudyWorkspace(scheduleSource, sourceCodes),
    [scheduleSource, sourceCodes],
  );
  const fileMap = useMemo(
    () =>
      Object.fromEntries(studyWorkspace.files.map((file) => [file.id, file])),
    [studyWorkspace.files],
  );

  const activeFile = activeId ? fileMap[activeId] : undefined;
  const canEditActiveSource = Boolean(
    activeFile?.ownerUserId && activeFile.ownerUserId === currentUser?.userId,
  );
  const modalLocalContents = useMemo(
    () =>
      Object.fromEntries(
        studyWorkspace.files
          .filter(isProblemSource)
          .map((file) => [
            file.id,
            sourceContents[file.id] ?? file.content,
          ]),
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

  const problems = useMemo(() => sourceProblems(scheduleSource), [scheduleSource]);
  const serializedProblems = JSON.stringify(problems);

  useEffect(() => {
    let cancelled = false;
    const problemsToSync = JSON.parse(serializedProblems) as typeof problems;
    const timer = window.setTimeout(() => {
      void syncStudySourceCodes(studyGroupId, problemsToSync)
        .then(({ sourceCodes: syncedSourceCodes }) => {
          if (cancelled) return;
          setSourceCodes(syncedSourceCodes);
          setSourceContents((current) => {
            const next = { ...current };
            for (const sourceCode of syncedSourceCodes) {
              const id = `source-${sourceCode.sourceCodeId}`;
              if (!(id in next)) next[id] = sourceCode.content;
            }
            return next;
          });
        })
        .catch(() => undefined);
    }, 500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [serializedProblems, studyGroupId]);

  const updateSourceContent = useCallback((id: string, next: string) => {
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
  }, [
    activeFile,
    canEditActiveSource,
    gitContents,
    sourceContents,
    syncMode,
  ]);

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
    if (!activeFile?.sourceCodeId || !canEditActiveSource) return;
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
      setExecutionError("언어를 변경하지 못했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setUpdatingLanguageId(undefined);
    }
  };

  const executeCode = async () => {
    if (!activeFile || !isProblemSource(activeFile)) return;

    setIsExecuting(true);
    setExecutionResult(null);
    setExecutionError(null);

    try {
      const result = await executeStudyCode(studyGroupId, {
        language: activeFile.language === "java" ? "JAVA" : "PYTHON",
        sourceCode: sourceContents[activeFile.id] ?? activeFile.content,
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
              <div className="relative flex min-h-9 shrink-0 items-center gap-2 px-4 font-mono text-[16px] text-code-faint">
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

                </div>

                {isProblemSource(activeFile) && (
                  <div className="ml-auto flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSyncMode("push")}
                      disabled={!canEditActiveSource}
                      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-code-border bg-code-raised px-3 text-[16px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <GithubIcon className="size-4" />
                      Git에 저장하기
                    </button>
                    <button
                      type="button"
                      onClick={() => setSyncMode("pull")}
                      disabled={!canEditActiveSource}
                      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-code-border bg-code-raised px-3 text-[16px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <GithubIcon className="size-4" />
                      Git에서 불러오기
                    </button>
                    <div
                      role="group"
                      aria-label={`${activeFile.name} 편집 언어`}
                      className="flex h-8 overflow-hidden rounded-lg bg-[#3182f6] p-0.5"
                    >
                      {(["java", "python"] as const).map((language) => (
                        <button
                          key={language}
                          type="button"
                          aria-pressed={activeFile.language === language}
                          disabled={
                            !canEditActiveSource ||
                            updatingLanguageId === activeFile.sourceCodeId
                          }
                          onClick={() => void changeLanguage(language)}
                          className={`inline-flex min-w-16 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 text-[16px] font-semibold leading-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3182f6] disabled:cursor-not-allowed ${
                            activeFile.language === language
                              ? "bg-white text-[#3182f6] shadow-sm"
                              : "text-white/75 hover:bg-white/15 hover:text-white disabled:hover:bg-transparent disabled:hover:text-white/75"
                          }`}
                        >
                          {language.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={executeCode}
                      disabled={isExecuting}
                      className="relative inline-flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#3182f6] px-3 text-[16px] font-semibold leading-5 text-white"
                    >
                      {isExecuting ? "실행 중..." : "코드실행"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeFile.kind === "schedule" ? (
              documentByKey.schedule && collaborationUser ? (
                <CollaborativeSchedule
                  studyGroupId={studyGroupId}
                  documentId={documentByKey.schedule.documentId}
                  initialValue={documentByKey.schedule.content}
                  onChange={setScheduleSource}
                  studyGroupName={studyGroupName}
                  user={collaborationUser}
                />
              ) : (
                <div className="flex flex-1 items-center justify-center text-code-faint">
                  일정을 불러오지 못했습니다.
                </div>
              )
            ) : activeFile.language === "markdown" ? (
              activeFile.id === "readme" && documentByKey.readme && collaborationUser ? (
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
            ) : (
              collaborationUser && activeFile.sourceCodeId ? (
                <CodeEditor
                  key={activeFile.id}
                  studyGroupId={studyGroupId}
                  sourceCodeId={activeFile.sourceCodeId}
                  initialValue={sourceContents[activeFile.id] ?? activeFile.content}
                  language={activeFile.language}
                  editable={canEditActiveSource}
                  user={collaborationUser}
                  replacement={
                    sourceReplacement?.fileId === activeFile.id
                      ? sourceReplacement
                      : undefined
                  }
                  onReplacementApplied={() => setSourceReplacement(undefined)}
                  onChange={(next) => updateSourceContent(activeFile.id, next)}
                  label={`${activeFile.name} 코드 편집기`}
                />
              ) : (
                <div className="flex flex-1 items-center justify-center text-code-faint">
                  소스코드를 불러오지 못했습니다.
                </div>
              )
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
            standardInput={standardInput}
            result={executionResult}
            error={executionError}
            isRunning={isExecuting}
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
        onClose={() => setSyncMode(null)}
      />
    </>
  );
}
