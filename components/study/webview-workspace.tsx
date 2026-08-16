"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Check, ChevronDown, ChevronUp, Play, X } from "lucide-react";

import { GithubIcon } from "@/components/icons";
import {
  ApiError,
  executeStudyCode,
  syncStudySourceCodes,
  updateStudySourceCodeLanguage,
  type CodeExecutionResult,
  type CurrentUser,
} from "@/lib/api";
import type {
  StudyGroupDocument,
  StudyGroupMember,
  StudySourceCode,
} from "@/lib/study-group-api";

import { CollaborativeSchedule } from "./collaboration";
import {
  createStudyWorkspace,
  isProblemSource,
  isSourceTemplate,
  sourceProblems,
  sourceTemplate,
  type CodeLanguage,
} from "./data";
import { GitSyncModal, type GitSyncMode } from "./git-sync-modal";

function EditorLoading() {
  return <div className="min-h-0 flex-1 bg-white" />;
}

const CodeEditor = dynamic(
  () => import("./code-editor").then((module) => module.CollaborativeCodeEditor),
  { ssr: false, loading: EditorLoading },
);

const MarkdownEditor = dynamic(
  () =>
    import("./rich-markdown-editor").then(
      (module) => module.CollaborativeMarkdownEditor,
    ),
  { ssr: false, loading: EditorLoading },
);

type WebviewTab = "code" | "schedule" | "readme";

const TABS: { id: WebviewTab; label: string }[] = [
  { id: "code", label: "코드" },
  { id: "schedule", label: "일정" },
  { id: "readme", label: "README" },
];

const CARD = "rounded-2xl border border-[#e5e8eb] bg-white";
const SECONDARY_BUTTON =
  "flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e5e8eb] bg-white text-[14px] font-semibold tracking-[-0.01em] text-[#4e5968] disabled:border-[#f2f4f6] disabled:text-[#c4c9cf]";
const FALLBACK =
  "flex min-h-0 flex-1 items-center justify-center px-8 text-center text-[14px] leading-6 text-[#8b95a1]";

function initialContents(sourceCodes: StudySourceCode[]) {
  return Object.fromEntries(
    sourceCodes.map((sourceCode) => [
      `source-${sourceCode.sourceCodeId}`,
      sourceCode.content,
    ]),
  );
}

export function WebviewWorkspace({
  studyGroupId,
  studyGroupName,
  studyGroupMembers,
  documents,
  initialSourceCodes,
  currentUser,
}: {
  studyGroupId: number;
  studyGroupName: string;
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
    () => initialContents(initialSourceCodes),
  );
  const [gitContents, setGitContents] = useState<Record<string, string>>(() =>
    initialContents(initialSourceCodes),
  );
  const [tab, setTab] = useState<WebviewTab>("code");
  const [selectedSourceId, setSelectedSourceId] = useState("");
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);
  const [updatingLanguageId, setUpdatingLanguageId] = useState<number>();
  const [syncMode, setSyncMode] = useState<GitSyncMode | null>(null);
  const [sourceReplacement, setSourceReplacement] = useState<{
    fileId: string;
    value: string;
  }>();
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
  const sourceFiles = useMemo(
    () => studyWorkspace.files.filter(isProblemSource),
    [studyWorkspace.files],
  );
  const problemFolders = useMemo(
    () =>
      studyWorkspace.tree.flatMap((node) =>
        node.type === "folder" && node.children.length > 0 ? [node] : [],
      ),
    [studyWorkspace.tree],
  );

  /** 일정에서 문제가 늘거나 줄면 선택이 사라질 수 있어 첫 파일로 되돌린다. */
  const activeSourceId = sourceFiles.some((file) => file.id === selectedSourceId)
    ? selectedSourceId
    : (sourceFiles[0]?.id ?? "");

  const activeFile = activeSourceId ? fileMap[activeSourceId] : undefined;
  const canEditActiveSource = Boolean(
    activeFile?.ownerUserId && activeFile.ownerUserId === currentUser?.userId,
  );
  const modalLocalContents = useMemo(
    () =>
      Object.fromEntries(
        sourceFiles.map((file) => [file.id, sourceContents[file.id] ?? file.content]),
      ),
    [sourceContents, sourceFiles],
  );
  const modalGitContents = useMemo(
    () =>
      Object.fromEntries(
        sourceFiles.map((file) => [file.id, gitContents[file.id] ?? file.content]),
      ),
    [gitContents, sourceFiles],
  );

  const problems = useMemo(
    () => sourceProblems(scheduleSource),
    [scheduleSource],
  );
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
  }, [activeFile, canEditActiveSource, gitContents, sourceContents, syncMode]);

  const documentByKey = useMemo(
    () =>
      Object.fromEntries(
        documents.map((document) => [
          document.key === "README" ? "readme" : "schedule",
          document,
        ]),
      ) as Record<string, StudyGroupDocument | undefined>,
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
        setSourceReplacement({ fileId, value: sourceTemplate(language) });
      }
    } catch {
      setExecutionError(
        "언어를 변경하지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
      setIsConsoleOpen(true);
    } finally {
      setUpdatingLanguageId(undefined);
    }
  };

  const executeCode = async () => {
    if (!activeFile || !isProblemSource(activeFile)) return;

    setIsExecuting(true);
    setIsConsoleOpen(true);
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

  const output = executionResult
    ? [executionResult.stdout, executionResult.stderr].filter(Boolean).join("\n")
    : "";

  return (
    <>
      <header className="shrink-0 px-5 pb-4">
        <h1 className="truncate text-[24px] font-bold tracking-[-0.03em] text-[#191f28]">
          {studyGroupName}
        </h1>
        <p className="mt-1 text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]">
          멤버 {studyGroupMembers.length}명 · 문제 {problemFolders.length}개
        </p>
      </header>

      <div
        role="tablist"
        aria-label="스터디 작업 공간"
        className="mx-5 mb-4 flex shrink-0 gap-1 rounded-2xl bg-[#f2f4f6] p-1"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-11 flex-1 rounded-xl text-[15px] font-semibold tracking-[-0.01em] transition-colors ${
              tab === id
                ? "bg-white text-[#191f28] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                : "text-[#8b95a1]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "code" &&
        (activeFile ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="shrink-0 space-y-2 px-5 pb-3">
              <button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className={`${CARD} flex w-full items-center gap-3 px-4 py-3 text-left`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium tracking-[-0.01em] text-[#8b95a1]">
                    {activeFile.breadcrumbs[1]}
                  </span>
                  <span className="mt-0.5 block truncate text-[16px] font-bold tracking-[-0.02em] text-[#191f28]">
                    {activeFile.name}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[#8b95a1]"
                />
                <span className="sr-only">코드 파일 바꾸기</span>
              </button>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label={`${activeFile.name} 편집 언어`}
                  className="flex h-11 flex-1 gap-1 rounded-xl bg-[#f2f4f6] p-1"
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
                      className={`flex-1 rounded-lg text-[14px] font-semibold tracking-[-0.01em] transition-colors disabled:cursor-not-allowed ${
                        activeFile.language === language
                          ? "bg-white text-[#191f28] shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
                          : "text-[#8b95a1]"
                      }`}
                    >
                      {language.toUpperCase()}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void executeCode()}
                  disabled={isExecuting}
                  className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[#3182f6] px-5 text-[15px] font-semibold tracking-[-0.01em] text-white disabled:bg-[#b0c8ec]"
                >
                  <Play aria-hidden="true" className="size-4" fill="currentColor" />
                  {isExecuting ? "실행 중" : "실행"}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSyncMode("push")}
                  disabled={!canEditActiveSource}
                  className={SECONDARY_BUTTON}
                >
                  <GithubIcon className="size-4" />
                  Git에 저장
                </button>
                <button
                  type="button"
                  onClick={() => setSyncMode("pull")}
                  disabled={!canEditActiveSource}
                  className={SECONDARY_BUTTON}
                >
                  <GithubIcon className="size-4" />
                  Git에서 불러오기
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col border-y border-[#e5e8eb]">
              {collaborationUser && activeFile.sourceCodeId ? (
                <CodeEditor
                  key={activeFile.id}
                  studyGroupId={studyGroupId}
                  sourceCodeId={activeFile.sourceCodeId}
                  initialValue={
                    sourceContents[activeFile.id] ?? activeFile.content
                  }
                  language={activeFile.language === "java" ? "java" : "python"}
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
                  wrapLines
                />
              ) : (
                <p className={FALLBACK}>소스코드를 불러오지 못했습니다.</p>
              )}
            </div>

            <section className="shrink-0">
              <h2>
                <button
                  type="button"
                  aria-expanded={isConsoleOpen}
                  onClick={() => setIsConsoleOpen((open) => !open)}
                  className="flex h-13 w-full items-center gap-2 px-5 text-left"
                >
                  <span className="text-[15px] font-bold tracking-[-0.02em] text-[#333d4b]">
                    입력 · 실행 결과
                  </span>
                  {isExecuting ? (
                    <span className="rounded-md bg-[#e8f3ff] px-2 py-0.5 text-[12px] font-semibold text-[#3182f6]">
                      실행 중
                    </span>
                  ) : executionError ? (
                    <span className="rounded-md bg-[#ffeceb] px-2 py-0.5 text-[12px] font-semibold text-[#ff3b30]">
                      실패
                    </span>
                  ) : executionResult ? (
                    <span className="rounded-md bg-[#f2f4f6] px-2 py-0.5 text-[12px] font-semibold text-[#6b7684]">
                      {executionResult.durationMs ?? 0}ms
                    </span>
                  ) : null}
                  {isConsoleOpen ? (
                    <ChevronDown
                      aria-hidden="true"
                      className="ml-auto size-5 shrink-0 text-[#8b95a1]"
                    />
                  ) : (
                    <ChevronUp
                      aria-hidden="true"
                      className="ml-auto size-5 shrink-0 text-[#8b95a1]"
                    />
                  )}
                </button>
              </h2>

              {isConsoleOpen && (
                <div className="thin-scroll max-h-[38vh] space-y-4 overflow-y-auto px-5 pb-6">
                  <div>
                    <label
                      htmlFor="webview-standard-input"
                      className="mb-1.5 block text-[13px] font-semibold tracking-[-0.01em] text-[#6b7684]"
                    >
                      표준 입력
                    </label>
                    <textarea
                      id="webview-standard-input"
                      value={standardInput}
                      onChange={(event) => setStandardInput(event.target.value)}
                      disabled={isExecuting}
                      rows={3}
                      spellCheck={false}
                      placeholder="프로그램에 전달할 입력값을 작성하세요."
                      className={`${CARD} w-full resize-none px-3.5 py-3 font-mono text-[14px] leading-6 text-[#333d4b] outline-none placeholder:font-sans placeholder:text-[#b0b8c1] focus:border-[#3182f6] disabled:bg-[#f9fafb]`}
                    />
                  </div>

                  <div aria-live="polite">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#6b7684]">
                        실행 결과
                      </span>
                      {!isExecuting &&
                        executionResult &&
                        executionResult.exitCode !== null && (
                          <span className="text-[12px] font-medium text-[#8b95a1]">
                            종료 코드 {executionResult.exitCode}
                          </span>
                        )}
                    </div>
                    <pre className="min-h-20 whitespace-pre-wrap break-words rounded-2xl bg-[#f9fafb] px-3.5 py-3 font-mono text-[14px] leading-6 text-[#333d4b]">
                      {isExecuting
                        ? "코드를 실행하고 있습니다."
                        : executionError
                          ? executionError
                          : executionResult
                            ? output || "출력 없음"
                            : "실행 버튼을 누르면 결과가 표시돼요."}
                    </pre>
                    {executionResult?.outputTruncated && (
                      <p className="mt-1.5 text-[12px] text-[#8b95a1]">
                        출력이 길어 일부가 생략됐어요.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
            <p className="text-[17px] font-bold tracking-[-0.02em] text-[#333d4b]">
              아직 코드 파일이 없어요
            </p>
            <p className="text-[14px] leading-6 tracking-[-0.01em] text-[#8b95a1]">
              일정 탭에서 문제를 추가하면 멤버별 코드 파일이 자동으로
              만들어져요.
            </p>
          </div>
        ))}

      {tab === "schedule" &&
        (documentByKey.schedule && collaborationUser ? (
          <div className="flex min-h-0 flex-1 flex-col border-t border-[#e5e8eb]">
            <CollaborativeSchedule
              studyGroupId={studyGroupId}
              documentId={documentByKey.schedule.documentId}
              initialValue={documentByKey.schedule.content}
              onChange={setScheduleSource}
              studyGroupName={studyGroupName}
              user={collaborationUser}
            />
          </div>
        ) : (
          <p className={FALLBACK}>일정을 불러오지 못했습니다.</p>
        ))}

      {tab === "readme" &&
        (documentByKey.readme && collaborationUser ? (
          <div className="flex min-h-0 flex-1 flex-col border-t border-[#e5e8eb]">
            <MarkdownEditor
              studyGroupId={studyGroupId}
              documentId={documentByKey.readme.documentId}
              fileName="README.md"
              initialValue={documentByKey.readme.content}
              user={collaborationUser}
              onChange={() => undefined}
            />
          </div>
        ) : (
          <p className={FALLBACK}>README를 불러오지 못했습니다.</p>
        ))}

      {isPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40">
          <button
            type="button"
            aria-label="코드 파일 목록 닫기"
            onClick={() => setIsPickerOpen(false)}
            className="absolute inset-0"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="코드 파일 선택"
            className="thin-scroll relative max-h-[72dvh] w-full overflow-y-auto rounded-t-3xl bg-white pb-8"
          >
            <div className="sticky top-0 flex items-center gap-2 bg-white px-5 pb-3 pt-5">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-[#191f28]">
                코드 파일
              </h2>
              <button
                type="button"
                onClick={() => setIsPickerOpen(false)}
                aria-label="닫기"
                className="ml-auto flex size-9 items-center justify-center rounded-full bg-[#f2f4f6] text-[#6b7684]"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            {problemFolders.map((folder) => (
              <section key={folder.id} className="px-5 pt-3">
                <h3 className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[#8b95a1]">
                  {folder.name}
                </h3>
                <ul className={`${CARD} mt-2 overflow-hidden`}>
                  {folder.children.map((child) => {
                    const file =
                      child.type === "file" ? fileMap[child.id] : undefined;
                    if (!file) return null;

                    const isSelected = file.id === activeSourceId;
                    const isMine =
                      file.ownerUserId !== undefined &&
                      file.ownerUserId === currentUser?.userId;

                    return (
                      <li
                        key={file.id}
                        className="border-b border-[#f2f4f6] last:border-b-0"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSourceId(file.id);
                            setIsPickerOpen(false);
                          }}
                          aria-current={isSelected ? "true" : undefined}
                          className="flex min-h-14 w-full items-center gap-2 px-4 py-3 text-left"
                        >
                          <span className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[#191f28]">
                            {file.name}
                          </span>
                          {isMine && (
                            <span className="shrink-0 rounded-md bg-[#e8f3ff] px-1.5 py-0.5 text-[12px] font-semibold text-[#3182f6]">
                              내 코드
                            </span>
                          )}
                          <span className="ml-auto shrink-0 text-[13px] font-medium text-[#8b95a1]">
                            {file.language.toUpperCase()}
                          </span>
                          {isSelected && (
                            <Check
                              aria-hidden="true"
                              className="size-5 shrink-0 text-[#3182f6]"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      <GitSyncModal
        open={syncMode !== null}
        mode={syncMode ?? "push"}
        fileId={activeSourceId}
        fileName={activeFile?.name}
        local={modalLocalContents}
        remote={modalGitContents}
        onConfirm={confirmSync}
        onClose={() => setSyncMode(null)}
      />
    </>
  );
}
