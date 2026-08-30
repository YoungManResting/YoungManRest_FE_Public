"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, CircleCheck } from "lucide-react";

import { getSourceCodeMemo, updateSourceCodeMemo } from "@/lib/study/api";
import type { SourceCodeMemo as SourceCodeMemoValue } from "@/lib/study/types";

const EMPTY_MEMO: SourceCodeMemoValue = {
  completed: false,
  timeComplexity: "",
  spaceComplexity: "",
  approach: "",
  keyIdea: "",
};

export function SourceCodeMemo({
  studyGroupId,
  sourceCodeId,
  editable,
  onCompletedChange,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  editable: boolean;
  onCompletedChange: (completed: boolean) => void;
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

  const updateMemo = (change: Partial<SourceCodeMemoValue>) => {
    const nextMemo = { ...latestMemo.current, ...change };
    latestMemo.current = nextMemo;
    isDirty.current = true;
    setMemo(nextMemo);
    return nextMemo;
  };

  const saveMemo = async (memoToSave = latestMemo.current) => {
    if (!editable || !isDirty.current) return;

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
      onCompletedChange(savedMemo.completed);
    } catch {
      isDirty.current = true;
      setSaveError(true);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-9 shrink-0 items-center justify-between px-3 text-[14px] font-medium text-code-dim">
        <span>메모</span>
        <button
          type="button"
          aria-label="메모 완료"
          aria-pressed={memo.completed}
          disabled={!editable || isLoading}
          onClick={() => {
            const nextMemo = updateMemo({ completed: !memo.completed });
            void saveMemo(nextMemo);
          }}
          className="inline-flex size-7 items-center justify-center rounded-full bg-code-raised text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          {memo.completed ? (
            <CircleCheck aria-hidden="true" className="size-5" />
          ) : (
            <Circle aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {isLoading ? (
        <div className="flex min-h-0 flex-1 items-center justify-center text-[13px] text-code-faint">
          메모를 불러오는 중입니다.
        </div>
      ) : (
        <div className="min-h-0 overflow-y-auto p-3">
          <table className="w-full table-fixed border-collapse border border-code-border text-left font-sans text-[13px]">
        <thead>
          <tr className="border-y border-code-border text-code-dim">
            <th scope="col" className="px-3 py-2 font-medium">
              시간 복잡도
            </th>
            <th scope="col" className="border-l border-code-border px-3 py-2 font-medium">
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
                onChange={(event) => updateMemo({ timeComplexity: event.target.value })}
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
                onChange={(event) => updateMemo({ spaceComplexity: event.target.value })}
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
            onChange={(approach) => updateMemo({ approach })}
            onBlur={saveMemo}
          />
          <MemoField
            label="핵심 아이디어"
            value={memo.keyIdea}
            editable={editable}
            placeholder="문제를 풀 수 있었던 핵심 아이디어는 무엇이었나요?"
            onChange={(keyIdea) => updateMemo({ keyIdea })}
            onBlur={saveMemo}
          />

          {saveError && (
            <p className="mt-2 text-right text-[11px] text-red-400">
              메모를 저장하지 못했습니다. 다시 입력칸을 벗어나면 재시도합니다.
            </p>
          )}
        </div>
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
