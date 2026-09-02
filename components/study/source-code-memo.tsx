"use client";

import { useEffect, useRef, useState } from "react";
import { File, GitFork, MessageCircleMore } from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import {
  disconnectGitHub,
  getAvailableGitHubRepositories,
  startGitHubInstallation,
  type AvailableRepository,
  type Repository,
} from "@/lib/auth/api";
import type { CodeLanguage } from "@/lib/study/workspace";

import {
  getSourceCodeMemo,
  pushStudySourceCodeToGitHub,
  updateSourceCodeMemo,
} from "@/lib/study/api";
import type {
  SourceCodeAnalysis,
  SourceCodeAnalysisUsage,
  SourceCodeMemo as SourceCodeMemoValue,
} from "@/lib/study/types";

import type { CollaborationUser } from "./collaboration";
import { SourceCodeComments } from "./source-code-comments";
import { SourceCodeVisualization } from "./source-code-visualization";

type SourcePanelTab = "memo" | "messages" | "visualization" | "github";

const EMPTY_MEMO: SourceCodeMemoValue = {
  timeComplexity: "",
  spaceComplexity: "",
  approach: "",
  keyIdea: "",
};

export function SourceCodeMemo({
  studyGroupId,
  sourceCodeId,
  editable,
  activeTab,
  onActiveTabChange,
  user,
  sourceCode,
  language,
  fileName,
  studyGroupName,
  githubLogin,
  repository,
  initialVisualization,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  editable: boolean;
  activeTab: SourcePanelTab;
  onActiveTabChange: (tab: SourcePanelTab) => void;
  user: CollaborationUser | null;
  sourceCode: string;
  language: CodeLanguage;
  fileName: string;
  studyGroupName: string;
  githubLogin: string | null;
  repository: Repository | null;
  initialVisualization?: {
    analysis: SourceCodeAnalysis | undefined;
    sourceCodeId: number;
    usage: SourceCodeAnalysisUsage;
  };
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-9 shrink-0 items-center border-b border-code-border bg-code-panel px-3 text-code-dim">
        <TabButton
          label="메모"
          active={activeTab === "memo"}
          onClick={() => onActiveTabChange("memo")}
        >
          <File aria-hidden="true" className="size-4" />
        </TabButton>
        <TabButton
          label="메시지"
          active={activeTab === "messages"}
          onClick={() => onActiveTabChange("messages")}
        >
          <MessageCircleMore aria-hidden="true" className="size-4" />
        </TabButton>
        <TabButton
          label="AI 코드 시각화"
          active={activeTab === "visualization"}
          onClick={() => onActiveTabChange("visualization")}
        >
          <GitFork aria-hidden="true" className="size-4" />
        </TabButton>
        <TabButton
          label="GitHub"
          active={activeTab === "github"}
          onClick={() => onActiveTabChange("github")}
        >
          <GithubIcon className="size-4" />
        </TabButton>
      </header>
      {activeTab === "github" ? (
        <GitHubPanel
          studyGroupId={studyGroupId}
          sourceCodeId={sourceCodeId}
          sourceCode={sourceCode}
          studyGroupName={studyGroupName}
          githubLogin={githubLogin}
          initialRepository={repository}
        />
      ) : activeTab === "visualization" ? (
        <SourceCodeVisualization
          studyGroupId={studyGroupId}
          sourceCodeId={sourceCodeId}
          sourceCode={sourceCode}
          language={language}
          fileName={fileName}
          initialVisualization={initialVisualization}
        />
      ) : activeTab === "messages" ? (
        <SourceCodeComments
          studyGroupId={studyGroupId}
          sourceCodeId={sourceCodeId}
          user={user}
        />
      ) : (
        <SourceCodeMemoForm
          studyGroupId={studyGroupId}
          sourceCodeId={sourceCodeId}
          editable={editable}
        />
      )}
    </div>
  );
}

function GitHubPanel({
  studyGroupId,
  sourceCodeId,
  sourceCode,
  studyGroupName,
  githubLogin,
  initialRepository,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  sourceCode: string;
  studyGroupName: string;
  githubLogin: string | null;
  initialRepository: Repository | null;
}) {
  const repository = initialRepository;
  const [busyAction, setBusyAction] = useState<"INSTALL" | "PUSH" | "DISCONNECT" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [commitMessage, setCommitMessage] = useState("");

  const startInstallation = async () => {
    setBusyAction("INSTALL");
    setError("");
    try {
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set("tab", "github");
      currentUrl.searchParams.delete("github");
      const result = await startGitHubInstallation(
        `${currentUrl.pathname}${currentUrl.search}`,
      );
      window.location.assign(result.installationUrl);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "GitHub App 설치를 시작하지 못했습니다.",
      );
      setBusyAction(null);
    }
  };

  const pushSourceCode = async () => {
    setBusyAction("PUSH");
    setError("");
    setMessage("");
    try {
      const result = await pushStudySourceCodeToGitHub(
        studyGroupId,
        sourceCodeId,
        repository!.id!,
        sourceCode,
        commitMessage,
      );
      setMessage(`GitHub에 저장했습니다: ${result.path}`);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "소스코드를 GitHub에 저장하지 못했습니다.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const disconnect = async () => {
    if (!window.confirm("GitHub 연동을 해제할까요?")) return;
    setBusyAction("DISCONNECT");
    setError("");
    try {
      await disconnectGitHub();
      window.location.reload();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "GitHub 연동을 해제하지 못했습니다.");
      setBusyAction(null);
    }
  };

  if (githubLogin && !repository) {
    return (
      <GitHubRepositoryPicker
        studyGroupId={studyGroupId}
        sourceCodeId={sourceCodeId}
        sourceCode={sourceCode}
      />
    );
  }

  if (repository) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="rounded-xl border border-code-border bg-code-panel/50 p-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-code-raised text-code-fg">
              <GithubIcon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-[13px] font-semibold text-code-fg">
                  {repository.owner}/{repository.name}
                </p>
                <span className="shrink-0 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                  연결됨
                </span>
              </div>
              <p className="mt-1 text-[11px] text-code-faint">
                {repository.defaultBranch} · {repository.visibility}
              </p>
            </div>
            <a
              href={repository.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 text-[11px] text-code-faint transition-colors hover:text-code-fg hover:underline"
            >
              열기
            </a>
          </div>
        </div>

        <p className="mt-3 text-[12px] leading-5 text-code-faint">
          {studyGroupName}의 현재 소스코드를 연결된 저장소에 커밋합니다.
        </p>
        <input
          value={commitMessage}
          onChange={(event) => setCommitMessage(event.target.value)}
          maxLength={200}
          placeholder="커밋 메시지 (비우면 기본 메시지)"
          disabled={busyAction !== null}
          className="mt-3 h-9 w-full rounded-lg border border-code-border bg-code-panel px-3 text-[12px] text-code-fg placeholder:text-code-dim disabled:opacity-50"
        />
        <GitHubPanelNotice message={message} error={error} />

        <button
          type="button"
          onClick={() => void pushSourceCode()}
          disabled={busyAction !== null}
          className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busyAction === "PUSH" ? "저장 중..." : "GitHub에 저장"}
        </button>
        <button
          type="button"
          onClick={() => void disconnect()}
          disabled={busyAction !== null}
          className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-lg border border-code-border px-4 text-[12px] font-semibold text-code-faint transition-colors hover:bg-code-raised hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busyAction === "DISCONNECT" ? "해제 중..." : "GitHub 연동 해제"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-8 text-center">
      <div className="flex size-11 items-center justify-center rounded-xl border border-code-border bg-code-panel text-code-fg">
        <GithubIcon className="size-5" />
      </div>
      <h2 className="mt-4 text-[14px] font-semibold text-code-fg">GitHub에 저장</h2>
      <p className="mt-1 max-w-60 text-[12px] leading-5 text-code-faint">
        {githubLogin
          ? "연결을 다시 완료하려면 GitHub App 설치 화면에서 저장소 하나를 선택해 주세요."
          : "GitHub App 설치 화면에서 선택한 저장소에만 소스코드를 저장합니다."}
      </p>
      <div className="mt-5 w-full max-w-56">
        <button
          type="button"
          onClick={() => void startInstallation()}
          disabled={busyAction !== null}
          className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-accent px-3 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busyAction === "INSTALL" ? "이동 중..." : "저장소 선택"}
        </button>
      </div>
      <GitHubPanelNotice message={message} error={error} />
    </div>
  );
}

function GitHubRepositoryPicker({
  studyGroupId,
  sourceCodeId,
  sourceCode,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  sourceCode: string;
}) {
  const [repositories, setRepositories] = useState<AvailableRepository[]>([]);
  const [repositoryId, setRepositoryId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [commitMessage, setCommitMessage] = useState("");

  useEffect(() => {
    void getAvailableGitHubRepositories()
      .then((items) => {
        setRepositories(items);
        setRepositoryId(items[0]?.id ?? null);
      })
      .catch((caughtError) => setError(caughtError instanceof Error ? caughtError.message : "저장소 목록을 불러오지 못했습니다."));
  }, []);

  const push = async () => {
    if (repositoryId == null) return;
    setBusy(true);
    setError("");
    try {
      await pushStudySourceCodeToGitHub(
        studyGroupId, sourceCodeId, repositoryId, sourceCode, commitMessage,
      );
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "GitHub에 저장하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const disconnect = async () => {
    if (!window.confirm("GitHub 연동을 해제할까요?")) return;
    setBusy(true);
    setError("");
    try {
      await disconnectGitHub();
      window.location.reload();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "GitHub 연동을 해제하지 못했습니다.");
      setBusy(false);
    }
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <p className="text-[13px] text-code-faint">저장할 GitHub 저장소를 선택하세요.</p>
      <select value={repositoryId ?? ""} onChange={(event) => setRepositoryId(Number(event.target.value))} disabled={busy || repositories.length === 0} className="mt-3 h-10 w-full rounded-lg border border-code-border bg-code-panel px-3 text-[13px] text-code-fg">
        {repositories.map((repository) => <option key={repository.id} value={repository.id}>{repository.owner}/{repository.name}</option>)}
      </select>
      <input value={commitMessage} onChange={(event) => setCommitMessage(event.target.value)} maxLength={200} placeholder="커밋 메시지 (비우면 기본 메시지)" disabled={busy} className="mt-3 h-9 w-full rounded-lg border border-code-border bg-code-panel px-3 text-[12px] text-code-fg placeholder:text-code-dim disabled:opacity-50" />
      <button type="button" onClick={() => void push()} disabled={busy || repositoryId == null} className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-accent px-4 text-[12px] font-semibold text-white disabled:opacity-50">
        {busy ? "저장 중..." : "선택한 저장소에 저장"}
      </button>
      <button type="button" onClick={() => void disconnect()} disabled={busy} className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-lg border border-code-border px-4 text-[12px] font-semibold text-code-faint transition-colors hover:bg-code-raised hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50">
        {busy ? "처리 중..." : "GitHub 연동 해제"}
      </button>
      <GitHubPanelNotice message="" error={error} />
    </div>
  );
}

function GitHubPanelNotice({
  message,
  error,
}: {
  message: string;
  error: string;
}) {
  if (!message && !error) return null;

  return (
    <p
      role={error ? "alert" : "status"}
      className={`mt-3 rounded-lg px-3 py-2 text-[11px] leading-5 ${
        error
          ? "bg-red-400/10 text-red-400"
          : "bg-emerald-400/10 text-emerald-400"
      }`}
    >
      {error || message}
    </p>
  );
}

function TabButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-full items-center px-3 transition-colors hover:bg-code-raised hover:text-code-fg focus-visible:outline-none ${active ? "bg-code-bg text-code-fg" : "text-code-dim"}`}
    >
      {children}
    </button>
  );
}

function SourceCodeMemoForm({
  studyGroupId,
  sourceCodeId,
  editable,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  editable: boolean;
}) {
  const [memo, setMemo] = useState<SourceCodeMemoValue>(EMPTY_MEMO);
  const [isLoading, setIsLoading] = useState(true);
  const [saveError, setSaveError] = useState(false);
  const latestMemo = useRef<SourceCodeMemoValue>(EMPTY_MEMO);
  const isDirty = useRef(false);

  useEffect(() => {
    let active = true;
    void getSourceCodeMemo(studyGroupId, sourceCodeId)
      .then((nextMemo) => {
        if (!active) return;
        latestMemo.current = nextMemo;
        setMemo(nextMemo);
      })
      .catch(() => {
        if (!active) return;
        latestMemo.current = EMPTY_MEMO;
        setMemo(EMPTY_MEMO);
        setSaveError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sourceCodeId, studyGroupId]);

  const changeMemo = (change: Partial<SourceCodeMemoValue>) => {
    const nextMemo = { ...latestMemo.current, ...change };
    latestMemo.current = nextMemo;
    isDirty.current = true;
    setMemo(nextMemo);
  };

  const saveMemo = async () => {
    if (!editable || !isDirty.current) return;
    const memoToSave = latestMemo.current;
    isDirty.current = false;
    setSaveError(false);
    try {
      const savedMemo = await updateSourceCodeMemo(
        studyGroupId,
        sourceCodeId,
        memoToSave,
      );
      if (latestMemo.current === memoToSave) {
        latestMemo.current = savedMemo;
        setMemo(savedMemo);
      }
    } catch {
      isDirty.current = true;
      setSaveError(true);
    }
  };

  if (isLoading)
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center text-[13px] text-code-faint">
        메모를 불러오는 중입니다.
      </div>
    );

  return (
    <div className="min-h-0 overflow-y-auto p-3">
      <table className="w-full table-fixed border-collapse border border-code-border text-left font-sans text-[13px]">
        <thead>
          <tr className="border-y border-code-border text-code-dim">
            <th scope="col" className="px-3 py-2 font-medium">
              시간 복잡도
            </th>
            <th
              scope="col"
              className="border-l border-code-border px-3 py-2 font-medium"
            >
              공간 복잡도
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-3 py-2">
              <input
                aria-label="시간 복잡도"
                value={memo.timeComplexity}
                disabled={!editable}
                onChange={(event) =>
                  changeMemo({ timeComplexity: event.target.value })
                }
                onBlur={() => void saveMemo()}
                placeholder="예: O(n)"
                className="w-full bg-transparent font-mono text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
              />
            </td>
            <td className="border-l border-code-border px-3 py-2">
              <input
                aria-label="공간 복잡도"
                value={memo.spaceComplexity}
                disabled={!editable}
                onChange={(event) =>
                  changeMemo({ spaceComplexity: event.target.value })
                }
                onBlur={() => void saveMemo()}
                placeholder="예: O(1)"
                className="w-full bg-transparent font-mono text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
              />
            </td>
          </tr>
        </tbody>
      </table>
      <MemoField
        label="접근법"
        value={memo.approach}
        editable={editable}
        placeholder="나만의 접근법을 적어보세요"
        onChange={(approach) => changeMemo({ approach })}
        onBlur={saveMemo}
      />
      <MemoField
        label="핵심 아이디어"
        value={memo.keyIdea}
        editable={editable}
        placeholder="문제를 풀 수 있었던 핵심 아이디어는 무엇이었나요?"
        onChange={(keyIdea) => changeMemo({ keyIdea })}
        onBlur={saveMemo}
      />
      {saveError && (
        <p className="mt-2 text-right text-[11px] text-red-400">
          메모를 저장하지 못했습니다. 다시 입력칸을 벗어나면 재시도합니다.
        </p>
      )}
    </div>
  );
}

function MemoField({
  label,
  value,
  editable,
  placeholder,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  editable: boolean;
  placeholder: string;
  onChange: (value: string) => void;
  onBlur: () => Promise<void>;
}) {
  return (
    <table className="mt-3 w-full table-fixed border-collapse border border-code-border text-left font-sans text-[13px]">
      <tbody>
        <tr>
          <th
            scope="col"
            className="bg-code-panel px-3 py-2 text-left font-medium text-code-dim"
          >
            {label}
          </th>
        </tr>
        <tr>
          <td className="border-t border-code-border px-3 py-2">
            <textarea
              aria-label={label}
              value={value}
              disabled={!editable}
              onChange={(event) => onChange(event.target.value)}
              onBlur={() => void onBlur()}
              placeholder={placeholder}
              className="h-[200px] w-full resize-y bg-transparent font-sans leading-5 text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
            />
          </td>
        </tr>
      </tbody>
    </table>
  );
}
