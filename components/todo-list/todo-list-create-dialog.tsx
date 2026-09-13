"use client";

import { Plus, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { createTodo, createTodoGoal } from "@/lib/todo-list/api";
import { getBusinessTodayKey } from "@/lib/business-time";
import type { TodoDraft, TodoGoalDraft, TodoItem } from "@/lib/todo-list/types";

type TodoListPlanDialogProps = {
  initialDate: string;
  item: TodoItem | null;
  onClose: () => void;
  onDelete?: (todoId: number) => Promise<void>;
  onSave: (draft: TodoDraft) => Promise<void>;
};

export function TodoListPlanDialog({
  initialDate,
  item,
  onClose,
  onDelete,
  onSave,
}: TodoListPlanDialogProps) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [date, setDate] = useState(item?.date ?? initialDate);
  const [dueDate, setDueDate] = useState(item?.dueDate ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const editing = item !== null;

  const close = () => {
    if (!isSaving) onClose();
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (!normalizedTitle || isSaving || Boolean(dueDate && dueDate < date)) return;

    setIsSaving(true);
    try {
      await onSave({
        title: normalizedTitle,
        description: description.trim(),
        date,
        dueDate: dueDate || null,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    if (!item || !onDelete || isSaving) return;
    setIsSaving(true);
    try {
      await onDelete(item.todoId);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[3px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) close();
      }}
    >
      <section
        aria-label={editing ? "계획 수정" : "새 계획 추가"}
        aria-modal="true"
        role="dialog"
        className="flex min-h-[72dvh] w-full max-w-[700px] flex-col overflow-hidden rounded-t-[32px] bg-[#f9f9fc] shadow-[0_-20px_60px_rgba(0,0,0,0.16)] sm:min-h-[560px] sm:max-h-[86dvh] sm:rounded-[28px] sm:shadow-2xl"
      >
        <header className="flex justify-end px-5 pb-3 pt-4 sm:px-7 sm:pt-6">
          <button
            type="button"
            aria-label="닫기"
            onClick={close}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#ececf1] text-[#3a3a3c] transition-colors hover:bg-[#dfdfe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-5 pt-3 sm:px-8 sm:pt-5">
            <label className="block">
              <span className="sr-only">계획 제목</span>
              <input
                autoFocus
                maxLength={120}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="계획 제목"
                value={title}
                className="w-full border-0 bg-transparent py-2 text-[30px] font-bold leading-tight tracking-[-0.03em] text-[#171719] outline-none placeholder:font-semibold placeholder:text-[#aeaeb2] sm:text-[34px]"
              />
            </label>
            <label className="mt-3 flex min-h-[180px] flex-1 flex-col sm:min-h-[220px]">
              <span className="sr-only">상세 내용</span>
              <textarea
                maxLength={1000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="상세 내용 입력(선택)"
                value={description}
                className="min-h-[180px] w-full flex-1 resize-none border-0 bg-transparent py-2 text-[17px] leading-7 text-[#3a3a3c] outline-none placeholder:text-[#aeaeb2] sm:min-h-[220px] sm:text-lg"
              />
            </label>
          </div>
          <div className="border-t border-[#dedee3] bg-[#f9f9fc] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6 sm:pt-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="min-w-0">
                <span className="mb-1.5 block text-xs font-semibold text-[#8e8e93]">시작일</span>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(event) => {
                    const nextDate = event.target.value;
                    setDate(nextDate);
                    if (dueDate && dueDate < nextDate) setDueDate(nextDate);
                  }}
                  className="h-11 w-full rounded-xl bg-[#ececf1] px-3 text-sm font-semibold text-[#171719] outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"
                />
              </label>
              <label className="min-w-0">
                <span className="mb-1.5 block text-xs font-semibold text-[#8e8e93]">마감일</span>
                <input
                  type="date"
                  min={date}
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="h-11 w-full rounded-xl bg-[#ececf1] px-3 text-sm font-semibold text-[#171719] outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"
                />
              </label>
            </div>
            <div className="mt-4 flex items-center gap-3">
              {editing ? (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={remove}
                  className="h-12 min-w-24 cursor-pointer rounded-full bg-[#ff3b30] px-6 font-bold text-white transition-colors hover:bg-[#e5322a] disabled:cursor-not-allowed disabled:bg-[#dedee3]"
                >
                  삭제
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!title.trim() || isSaving || Boolean(dueDate && dueDate < date)}
                className="ml-auto h-12 min-w-24 cursor-pointer rounded-full bg-[#0a84ff] px-6 font-bold text-white transition-colors hover:bg-[#0077e6] disabled:cursor-not-allowed disabled:bg-[#dedee3] disabled:text-[#aeaeb2]"
              >
                {isSaving ? "저장 중..." : editing ? "저장" : "계획 추가"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

function TodoListGoalDialog({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const draft: TodoGoalDraft = { title: title.trim(), description: description.trim() };
    if (!draft.title || isSaving) return;

    setIsSaving(true);
    try {
      await createTodoGoal(draft);
      router.refresh();
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[3px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target && !isSaving) onClose();
      }}
    >
      <section
        aria-label="새 목표 추가"
        aria-modal="true"
        role="dialog"
        className="flex min-h-[72dvh] w-full max-w-[700px] flex-col overflow-hidden rounded-t-[32px] bg-[#f9f9fc] shadow-[0_-20px_60px_rgba(0,0,0,0.16)] sm:min-h-[560px] sm:max-h-[86dvh] sm:rounded-[28px] sm:shadow-2xl"
      >
        <header className="flex justify-end px-5 pb-3 pt-4 sm:px-7 sm:pt-6">
          <button
            type="button"
            aria-label="닫기"
            disabled={isSaving}
            onClick={onClose}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#ececf1] text-[#3a3a3c] transition-colors hover:bg-[#dfdfe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff] disabled:cursor-not-allowed"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-5 pt-3 sm:px-8 sm:pt-5">
            <label className="block">
              <span className="sr-only">목표 제목</span>
              <input
                autoFocus
                maxLength={120}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="목표 제목"
                value={title}
                className="w-full border-0 bg-transparent py-2 text-[30px] font-bold leading-tight tracking-[-0.03em] text-[#171719] outline-none placeholder:font-semibold placeholder:text-[#aeaeb2] sm:text-[34px]"
              />
            </label>
            <label className="mt-3 flex min-h-[180px] flex-1 flex-col sm:min-h-[220px]">
              <span className="sr-only">목표 본문</span>
              <textarea
                maxLength={1000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="목표 본문 입력(선택)"
                value={description}
                className="min-h-[180px] w-full flex-1 resize-none border-0 bg-transparent py-2 text-[17px] leading-7 text-[#3a3a3c] outline-none placeholder:text-[#aeaeb2] sm:min-h-[220px] sm:text-lg"
              />
            </label>
          </div>
          <div className="border-t border-[#dedee3] bg-[#f9f9fc] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-6 sm:pt-5">
            <button
              type="submit"
              disabled={!title.trim() || isSaving}
              className="ml-auto flex h-12 min-w-24 cursor-pointer items-center justify-center rounded-full bg-[#0a84ff] px-6 font-bold text-white transition-colors hover:bg-[#0077e6] disabled:cursor-not-allowed disabled:bg-[#dedee3] disabled:text-[#aeaeb2]"
            >
              {isSaving ? "저장 중..." : "목표 추가"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function TodoListCreateDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isGoalPage = pathname === "/todolist/goal";

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center bg-gradient-to-t from-white via-white/90 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-12">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="pointer-events-auto inline-flex h-12 w-full max-w-[400px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0a84ff] px-5 text-[15px] font-bold text-white shadow-[0_10px_28px_rgba(10,132,255,0.3)] transition-[background-color,transform,box-shadow] hover:bg-[#0077e6] hover:shadow-[0_12px_32px_rgba(10,132,255,0.36)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.5} />
          {isGoalPage ? "목표 추가" : "계획 추가"}
        </button>
      </div>
      {isOpen && isGoalPage ? <TodoListGoalDialog onClose={() => setIsOpen(false)} /> : null}
      {isOpen && !isGoalPage ? (
        <TodoListPlanDialog
          initialDate={getBusinessTodayKey()}
          item={null}
          onClose={() => setIsOpen(false)}
          onSave={async (draft) => {
            await createTodo(draft);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}
