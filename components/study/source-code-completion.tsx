"use client";

import { useState } from "react";
import { Circle, CircleCheck } from "lucide-react";

import { updateStudySourceCodeCompletion } from "@/lib/study/api";

export function SourceCodeCompletion({
  studyGroupId,
  sourceCodeId,
  completed,
  editable,
  onCompletedChange,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  completed: boolean;
  editable: boolean;
  onCompletedChange: (completed: boolean) => void;
}) {
  const [isUpdating, setIsUpdating] = useState(false);

  const toggle = async () => {
    if (isUpdating) return;

    const nextCompleted = !completed;
    setIsUpdating(true);
    try {
      await updateStudySourceCodeCompletion(
        studyGroupId,
        sourceCodeId,
        nextCompleted,
      );
      onCompletedChange(nextCompleted);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <button
      type="button"
      aria-label="문제 풀이 완료"
      aria-pressed={completed}
      disabled={!editable || isUpdating}
      onClick={() => void toggle()}
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-code-raised text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
    >
      {completed ? (
        <CircleCheck aria-hidden="true" className="size-5" />
      ) : (
        <Circle aria-hidden="true" className="size-5" />
      )}
    </button>
  );
}
