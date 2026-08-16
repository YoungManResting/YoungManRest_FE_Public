"use client";

import { CalendarDays, Check, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type TodoItem = {
  id: string;
  title: string;
  date: string;
  completed: boolean;
};

const INITIAL_TODOS = [
  ["지난달 서류 정리", true, -14],
  ["가족에게 안부 전화", true, -1],
  ["아침 산책 20분", true, 0],
  ["책상 위 물건 비우기", true, 0],
  ["장보기 목록 정리", false, 0],
  ["카드 명세서 확인", false, 0],
  ["저녁 약속 장소 예약", false, 0],
  ["책 30쪽 읽기", false, 0],
  ["내일 회의 자료 준비", false, 1],
  ["주말 일정 정리", false, 7],
] as const;

function addDays(dateKey: string, offset: number) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset, 12));
  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function createInitialItems(date: string): TodoItem[] {
  return INITIAL_TODOS.map(([title, completed, dayOffset], index) => ({
    id: `initial-${index + 1}`,
    title,
    date: addDays(date, dayOffset),
    completed,
  }));
}

function formatDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));

  return `${year}년 ${month}월 ${day}일 · ${weekday}`;
}

function ProgressRing({ completed, total }: { completed: number; total: number }) {
  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  const progress = total === 0 ? 0 : completed / total;

  return (
    <svg
      aria-label={`할 일 ${Math.round(progress * 100)}% 완료`}
      className="size-8 -rotate-90"
      role="img"
      viewBox="0 0 28 28"
    >
      <circle cx="14" cy="14" fill="none" r={radius} stroke="#e5e5ea" strokeWidth="3" />
      <circle
        cx="14"
        cy="14"
        fill="none"
        r={radius}
        stroke="#0a84ff"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - progress)}
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}

function TodoRow({
  item,
  onEdit,
  onToggle,
}: {
  item: TodoItem;
  onEdit: (item: TodoItem) => void;
  onToggle: (id: string) => void;
}) {
  return (
    <li className="flex min-h-14 items-center gap-3 border-b border-[#e5e5ea] last:border-b-0">
      <button
        type="button"
        aria-label={`${item.title} ${item.completed ? "완료됨" : "미완료"}`}
        aria-pressed={item.completed}
        onClick={() => onToggle(item.id)}
        className={`inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
          item.completed
            ? "border-[#0a84ff] bg-[#0a84ff] text-white"
            : "border-[#8e8e93] bg-white text-transparent hover:border-[#0a84ff]"
        }`}
      >
        <Check aria-hidden className="size-4" strokeWidth={3} />
      </button>
      <button
        type="button"
        onClick={() => onEdit(item)}
        className={`min-w-0 flex-1 cursor-pointer bg-transparent py-3 text-left text-[17px] leading-6 ${
          item.completed ? "text-[#8e8e93] line-through" : "text-[#171719]"
        }`}
      >
        <span className="line-clamp-2">{item.title}</span>
      </button>
    </li>
  );
}

function TodoAddRow({ onClick }: { onClick: () => void }) {
  return (
    <li className="border-b border-[#e5e5ea]">
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 text-left text-[#8e8e93] transition-colors hover:text-[#0a84ff]"
      >
        <span
          aria-hidden
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-current"
        />
        <span className="py-3 text-[17px] leading-6">계획 추가</span>
      </button>
    </li>
  );
}

type ComposerProps = {
  initialDate: string;
  item: TodoItem | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onSave: (draft: Pick<TodoItem, "title" | "date">) => void;
};

function TodoComposer({
  initialDate,
  item,
  onClose,
  onDelete,
  onSave,
}: ComposerProps) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [date, setDate] = useState(item?.date ?? initialDate);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-5 backdrop-blur-[2px] sm:items-center"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        aria-labelledby="todo-composer-title"
        aria-modal="true"
        role="dialog"
        className="w-full max-w-[700px] rounded-[24px] bg-white p-5 shadow-2xl sm:p-6"
      >
        <header className="mb-6 flex items-center justify-between gap-4">
          <h2 id="todo-composer-title" className="text-xl font-bold text-[#171719]">
            {item ? "할 일 수정" : "새로운 할 일"}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#f2f2f7] text-[#3a3a3c] hover:bg-[#e5e5ea]"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const normalizedTitle = title.trim();
            if (!normalizedTitle) return;
            onSave({ title: normalizedTitle, date });
          }}
        >
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#636366]">할 일</span>
            <input
              autoFocus
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="무엇을 할까요?"
              value={title}
              className="h-12 w-full rounded-xl border border-[#d1d1d6] bg-white px-4 text-base text-[#171719] placeholder:text-[#aeaeb2]"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[#636366]">날짜</span>
            <input
              type="date"
              onChange={(event) => setDate(event.target.value)}
              value={date}
              className="h-12 w-full rounded-xl border border-[#d1d1d6] bg-white px-4 text-base text-[#171719]"
            />
          </label>
          <div className="flex items-center gap-3 pt-2">
            {item ? (
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 font-semibold text-[#ff3b30] hover:bg-[#ff3b30]/10"
              >
                <Trash2 aria-hidden className="size-5" />
                삭제
              </button>
            ) : null}
            <button
              type="submit"
              disabled={!title.trim() || !date}
              className="ml-auto h-12 min-w-24 cursor-pointer rounded-xl bg-[#0a84ff] px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              저장
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function TodoListPage({
  initialDate,
  view,
}: {
  initialDate: string;
  view: "today" | "history";
}) {
  const [items, setItems] = useState(() => createInitialItems(initialDate));
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const showAllDates = view === "history";

  const todayItems = useMemo(
    () => items.filter((item) => item.date === initialDate),
    [initialDate, items],
  );
  const dateSections = useMemo(() => {
    const groups = new Map<string, TodoItem[]>();
    for (const item of items) groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
    return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
  }, [items]);
  const visibleItems = showAllDates ? [] : todayItems;
  const completedCount = visibleItems.filter((item) => item.completed).length;

  const openNewComposer = () => {
    setEditingItem(null);
    setComposerOpen(true);
  };

  const openEditComposer = (item: TodoItem) => {
    setEditingItem(item);
    setComposerOpen(true);
  };

  const closeComposer = () => {
    setComposerOpen(false);
    setEditingItem(null);
  };

  const toggleTodo = (id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const saveTodo = (draft: Pick<TodoItem, "title" | "date">) => {
    if (editingItem) {
      setItems((current) =>
        current.map((item) => (item.id === editingItem.id ? { ...item, ...draft } : item)),
      );
    } else {
      setItems((current) => [
        ...current,
        {
          ...draft,
          completed: false,
          id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ]);
    }
    closeComposer();
  };

  const deleteTodo = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
    closeComposer();
  };

  return (
    <div className="relative mx-auto min-h-[calc(100dvh-52px)] w-full max-w-[740px] px-5 pb-32 pt-10 sm:pt-14">
      <header className="mb-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-[#171719]">
            {showAllDates ? "목록" : "할 일"}
          </h1>
        </div>
        {!showAllDates ? (
          <Link
            aria-label="날짜별 전체 할 일 보기"
            href="/todolist/history"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-[#171719] hover:bg-[#f2f2f7]"
          >
            <CalendarDays aria-hidden className="size-6" />
          </Link>
        ) : null}
      </header>

      {showAllDates ? (
        <div className="space-y-6">
          {dateSections.map(([date, sectionItems]) => {
            const sectionCompleted = sectionItems.filter((item) => item.completed).length;
            return (
              <section key={date}>
                <div className="flex items-center justify-between gap-4 py-2">
                  <h2 className="text-[18px] font-bold text-[#636366]">{formatDate(date)}</h2>
                  <ProgressRing completed={sectionCompleted} total={sectionItems.length} />
                </div>
                <ul>
                  {sectionItems.map((item) => (
                    <TodoRow
                      item={item}
                      key={item.id}
                      onEdit={openEditComposer}
                      onToggle={toggleTodo}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <section>
          <div className="flex items-center justify-between gap-4 py-2">
            <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#8e8e93]">
              {formatDate(initialDate)}
            </h2>
            <ProgressRing completed={completedCount} total={todayItems.length} />
          </div>
          {todayItems.length ? (
            <ul className="mt-3">
              {todayItems.map((item) => (
                <TodoRow
                  item={item}
                  key={item.id}
                  onEdit={openEditComposer}
                  onToggle={toggleTodo}
                />
              ))}
              <TodoAddRow onClick={openNewComposer} />
            </ul>
          ) : (
            <div className="mt-3">
              <p className="py-10 text-center text-[#8e8e93]">오늘 등록된 할 일이 없습니다.</p>
              <ul>
                <TodoAddRow onClick={openNewComposer} />
              </ul>
            </div>
          )}
        </section>
      )}

      {composerOpen ? (
        <TodoComposer
          initialDate={initialDate}
          item={editingItem}
          onClose={closeComposer}
          onDelete={deleteTodo}
          onSave={saveTodo}
        />
      ) : null}
    </div>
  );
}
