"use client";

import { useEffect, useRef, useState } from "react";
import { File, GitFork, MessageCircleMore } from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import type { CodeLanguage } from "@/lib/study/workspace";

import { getSourceCodeMemo, updateSourceCodeMemo } from "@/lib/study/api";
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
        <GitHubPanel studyGroupName={studyGroupName} />
      ) : activeTab === "visualization" ? (
        <SourceCodeVisualization
          studyGroupId={studyGroupId}
          sourceCodeId={sourceCodeId}
          sourceCode={sourceCode}
          language={language}
          fileName={fileName}
          editable={editable}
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

function GitHubPanel({ studyGroupName }: { studyGroupName: string }) {
  const [connected, setConnected] = useState(false);

  if (connected) {
    return (
      <div className="relative min-h-0 flex-1">
        <header className="flex h-10 items-center gap-1.5 border-b border-code-border bg-code-panel px-3 text-[13px] text-code-dim">
          <GithubIcon className="size-4 shrink-0 text-code-fg" />
          <span className="truncate font-medium text-code-fg">레포지토리</span>
          <span aria-hidden="true" className="text-code-line">
            /
          </span>
          <span className="truncate">{studyGroupName}</span>
        </header>
        <button
          type="button"
          className="absolute bottom-3 right-4 z-10 inline-flex h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-accent px-4 text-[12px] font-semibold leading-5 text-white transition-colors hover:bg-accent-soft"
        >
          저장하기
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <GithubIcon className="size-7 text-code-faint" />
      <div>
        <h2 className="text-[14px] font-semibold text-code-fg">GitHub 연동</h2>
        <p className="mt-1 text-[12px] text-code-faint">
          GitHub 레포지토리 연결을 통해
          <br />
          스터디 기록을 저장해보세요.
        </p>
        <button
          type="button"
          onClick={() => setConnected(true)}
          className="mt-3 inline-flex h-9 items-center justify-center rounded-full bg-accent px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-soft"
        >
          레포지토리 생성
        </button>
        <button
          type="button"
          onClick={() => setConnected(true)}
          className="inline-flex h-9 items-center justify-center rounded-full border border-code-border bg-code-raised px-5 text-[12.5px] font-semibold text-code-fg transition-colors hover:bg-code-hover"
        >
          연동하기
        </button>
      </div>
    </div>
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
