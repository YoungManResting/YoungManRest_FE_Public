"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { updateTodoGoalCompletion } from "@/lib/todo-list/api";
import type { TodoGoal } from "@/lib/todo-list/types";

export function TodoGoalPage({ initialGoals }: { initialGoals: TodoGoal[] }) {
  const [goals, setGoals] = useState(initialGoals);
  const [sourceGoals, setSourceGoals] = useState(initialGoals);
  const [pendingGoalId, setPendingGoalId] = useState<number | null>(null);
  const router = useRouter();

  if (sourceGoals !== initialGoals) {
    setSourceGoals(initialGoals);
    setGoals(initialGoals);
  }

  const toggleGoal = async (goal: TodoGoal) => {
    if (pendingGoalId !== null) return;
    setPendingGoalId(goal.goalId);
    try {
      const updated = await updateTodoGoalCompletion(goal.goalId, !goal.completed);
      setGoals((current) => current.map((item) => (item.goalId === goal.goalId ? updated : item)));
      router.refresh();
    } finally {
      setPendingGoalId(null);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-[740px] px-5 pb-[max(6.5rem,calc(5.5rem+env(safe-area-inset-bottom)))] pt-10 sm:pt-14">
      <header className="mb-10">
        <h1 className="text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-[#171719]">목표</h1>
      </header>

      {goals.length ? (
        <ul className="overflow-hidden rounded-2xl bg-white">
          {goals.map((goal, index) => {
            const pending = pendingGoalId === goal.goalId;
            return (
              <li
                className={`flex min-h-[72px] items-center gap-3 px-4 py-4 sm:px-5 ${
                  index ? "border-t border-[#e5e5ea]" : ""
                }`}
                key={goal.goalId}
              >
                <button
                  type="button"
                  aria-label={`${goal.title} ${goal.completed ? "미완료로 변경" : "완료 처리"}`}
                  aria-pressed={goal.completed}
                  disabled={pending}
                  onClick={() => void toggleGoal(goal)}
                  className={`inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors disabled:cursor-not-allowed ${
                    goal.completed
                      ? "border-[#0a84ff] bg-[#0a84ff] text-white"
                      : "border-[#c7c7cc] bg-white text-transparent hover:border-[#0a84ff]"
                  }`}
                >
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                </button>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p
                    className={`text-[17px] font-semibold leading-6 tracking-[-0.02em] ${
                      goal.completed ? "text-[#8e8e93] line-through" : "text-[#171719]"
                    }`}
                  >
                    {goal.title}
                  </p>
                  {goal.description ? (
                    <p
                      className={`mt-1 whitespace-pre-wrap break-words text-[14px] leading-5 ${
                        goal.completed ? "text-[#aeaeb2]" : "text-[#6b6b70]"
                      }`}
                    >
                      {goal.description}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl bg-[#f7f7f9] px-5 py-8 text-center text-sm font-medium text-[#8e8e93]">
          등록된 목표가 없습니다.
        </p>
      )}
    </div>
  );
}
