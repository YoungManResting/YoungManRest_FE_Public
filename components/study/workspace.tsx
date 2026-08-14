"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { File } from "lucide-react";

import { CheckIcon, GithubIcon } from "@/components/icons";
import { FileKindIcon } from "@/components/file-icon";
import {
  ApiError,
  executeStudyCode,
  type CodeExecutionResult,
} from "@/lib/api";

import { BottomPanel } from "./bottom-panel";
import {
  JAVA_SOLUTION,
  PYTHON_SOLUTION,
  createStudyWorkspace,
  isProblemSource,
} from "./data";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";
import { Explorer } from "./sidebar";
import { CollaborativeSchedule } from "./collaboration";
import { StudyShell } from "./study-shell";
import type { CurrentUser } from "@/lib/api";
import type {
  StudyGroupDocument,
  StudyGroupMember,
} from "@/lib/study-group-api";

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

const CollaborativeMarkdownEditor = dynamic(
  () =>
    import("./rich-markdown-editor").then(
      (module) => module.CollaborativeMarkdownEditor,
    ),
  { ssr: false, loading: EditorLoading },
);

type CodeLanguage = "java" | "python";

function initialContents(
  files: ReturnType<typeof createStudyWorkspace>["files"],
  documents: StudyGroupDocument[],
) {
  const contents = Object.fromEntries(files.map((file) => [file.id, file.content]));
  for (const document of documents) {
    contents[document.key === "README" ? "readme" : "schedule"] = document.content;
  }
  return contents;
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
      className={`flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[16px] font-semibold transition-colors ${
        checked
          ? "border-[#73c991]/50 bg-[#73c991]/10 text-[#73c991]"
          : "border-code-border bg-code-raised text-code-dim hover:border-code-faint hover:text-code-fg"
      }`}
    >
      완료
      <span className="relative flex size-4 items-center justify-center">
        <input
          type="checkbox"
          aria-label={`${fileName} 풀이 완료`}
          checked={checked}
          onChange={onChange}
          className={`size-4 appearance-none rounded-[3px] border transition-colors ${
            checked
              ? "border-[#73c991] bg-[#73c991]"
              : "border-code-faint bg-transparent"
          }`}
        />
        {checked && (
          <CheckIcon className="pointer-events-none absolute size-3 text-code-bg" />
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
  documents,
  currentUser,
}: {
  studyGroupId: number;
  studyGroupName: string;
  isOwner: boolean;
  studyGroupMembers: StudyGroupMember[];
  documents: StudyGroupDocument[];
  currentUser: CurrentUser | null;
}) {
  const initialSchedule =
    documents.find((document) => document.key === "SCHEDULE")?.content ?? "";
  const initialWorkspace = useMemo(
    () => createStudyWorkspace(initialSchedule, studyGroupMembers),
    [initialSchedule, studyGroupMembers],
  );
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    initialContents(initialWorkspace.files, documents),
  );
  /** Git 원격 스냅샷. */
  const [gitContents, setGitContents] =
    useState<Record<string, string>>(() =>
      initialContents(initialWorkspace.files, documents),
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

  const updateActive = useCallback((next: string) => {
    if (!activeId) return;
    setDrafts((prev) => ({ ...prev, [activeId]: next }));
  }, [activeId]);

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

  const executeCode = async () => {
    if (!activeFile || !isProblemSource(activeFile) || !editorLanguage) return;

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
                    <SolvedCheckbox
                      fileName={activeFile.name}
                      checked={solvedIds.includes(activeFile.id)}
                      onChange={() => toggleSolved(activeFile.id)}
                    />
                    <button
                      type="button"
                      onClick={() => setSyncMode("push")}
                      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-code-border bg-code-raised px-3 text-[16px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
                    >
                      <GithubIcon className="size-4" />
                      Git에 저장하기
                    </button>
                    <button
                      type="button"
                      onClick={() => setSyncMode("pull")}
                      className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-code-border bg-code-raised px-3 text-[16px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg focus:outline-none focus-visible:border-accent"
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
                          aria-pressed={editorLanguage === language}
                          onClick={() => {
                            setLanguageOverrides((prev) => ({
                              ...prev,
                              [activeFile.id]: language,
                            }));
                            setDrafts((prev) => ({
                              ...prev,
                              [activeFile.id]:
                                language === "java"
                                  ? JAVA_SOLUTION
                                  : PYTHON_SOLUTION,
                            }));
                          }}
                          className={`inline-flex min-w-16 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 text-[16px] font-semibold leading-5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3182f6] ${
                            editorLanguage === language
                              ? "bg-white text-[#3182f6] shadow-sm"
                              : "text-white/75 hover:bg-white/15 hover:text-white"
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
                  onChange={updateActive}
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
                  user={collaborationUser}
                  onChange={updateActive}
                />
              ) : (
                <RichMarkdownEditor
                  key={activeFile.id}
                  value={contentOf(drafts, activeFile.id)}
                  fileName={activeFile.name}
                  onChange={updateActive}
                />
              )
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
        onClose={closeSync}
      />
    </>
  );
}
