"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CalendarDays, Check, GripVertical, X } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";

type TodoItem = {
  id: string;
  title: string;
  description: string;
  date: string;
  dueDate: string;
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

const DND_ACCESSIBILITY = {
  announcements: {
    onDragCancel: () => "순서 변경을 취소했습니다.",
    onDragEnd: ({ over }: { over: unknown }) =>
      over ? "새 위치에 항목을 놓았습니다." : "항목을 놓았습니다.",
    onDragOver: () => undefined,
    onDragStart: () => "순서 변경을 시작했습니다.",
  },
  screenReaderInstructions: {
    draggable:
      "스페이스 또는 엔터 키로 순서 변경을 시작하세요. 화살표 키로 이동하고 스페이스 또는 엔터 키로 놓습니다.",
  },
};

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
    description: "",
    date: addDays(date, dayOffset),
    dueDate: "",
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

function formatDatePickerValue(dateKey: string) {
  if (!dateKey) return "날짜 선택";

  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));

  return `${year}. ${String(month).padStart(2, "0")}. ${String(day).padStart(2, "0")}. (${weekday})`;
}

function createCalendarMonths(anchorDate: string) {
  const [anchorYear, anchorMonth] = anchorDate.split("-").map(Number);

  return Array.from({ length: 25 }, (_, index) => {
    const date = new Date(Date.UTC(anchorYear, anchorMonth - 1 + index - 8, 1, 12));
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
  });
}

function createDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function formatCalendarMonth(dateKey: string) {
  const [year, month] = dateKey.split("-").map(Number);
  return `${year}년 ${month}월`;
}

function DatePickerField({
  label,
  value,
  anchorDate,
  minDate,
  isOpen,
  onChange,
  onToggle,
}: {
  label: string;
  value: string;
  anchorDate: string;
  minDate?: string;
  isOpen: boolean;
  onChange: (date: string) => void;
  onToggle: () => void;
}) {
  const selectedDateRef = useRef<HTMLButtonElement>(null);
  const months = useMemo(() => createCalendarMonths(value || anchorDate), [anchorDate, value]);
  const [visibleMonth, setVisibleMonth] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    selectedDateRef.current?.scrollIntoView({ block: "center" });
  }, [isOpen]);

  return (
    <div className="relative min-w-0" data-date-picker>
      {isOpen ? (
        <div
          aria-label={`${label} 날짜 선택`}
          role="dialog"
          className="absolute inset-x-0 bottom-[calc(100%+0.5rem)] z-30 flex max-h-72 flex-col overflow-hidden rounded-2xl border border-[#dedee3] bg-white shadow-[0_16px_40px_rgba(0,0,0,0.18)]"
        >
          <div className="border-b border-[#e5e5ea] px-3 py-2.5 text-sm font-bold text-[#171719]">
            {visibleMonth ?? formatCalendarMonth(value || anchorDate)}
          </div>
          <div
            className="min-h-0 flex-1 overscroll-contain overflow-y-auto p-2"
            onScroll={(event) => {
              const container = event.currentTarget;
              const containerCenter =
                container.getBoundingClientRect().top + container.clientHeight / 2;
              const monthSections = Array.from(
                container.querySelectorAll<HTMLElement>("[data-calendar-month]"),
              );
              const closestMonth = monthSections.reduce<HTMLElement | null>(
                (closest, section) => {
                  if (!closest) return section;
                  const sectionRect = section.getBoundingClientRect();
                  const closestRect = closest.getBoundingClientRect();
                  const sectionDistance = Math.abs(
                    sectionRect.top + sectionRect.height / 2 - containerCenter,
                  );
                  const closestDistance = Math.abs(
                    closestRect.top + closestRect.height / 2 - containerCenter,
                  );
                  return sectionDistance < closestDistance ? section : closest;
                },
                null,
              );
              const monthLabel = closestMonth?.dataset.calendarMonth;
              if (monthLabel) setVisibleMonth(monthLabel);
            }}
          >
            {months.map(({ year, month }) => {
              const firstWeekday = new Date(Date.UTC(year, month - 1, 1, 12)).getUTCDay();
              const dayCount = new Date(Date.UTC(year, month, 0, 12)).getUTCDate();

              return (
                <section
                  className="mb-4 last:mb-0"
                  data-calendar-month={`${year}년 ${month}월`}
                  key={`${year}-${month}`}
                >
                  <div aria-hidden className="mb-1 grid grid-cols-7 text-center text-[10px] text-[#8e8e93]">
                    {['일', '월', '화', '수', '목', '금', '토'].map((weekday) => (
                      <span key={weekday}>{weekday}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1">
                    {Array.from({ length: firstWeekday }, (_, index) => (
                      <span aria-hidden key={`blank-${index}`} />
                    ))}
                    {Array.from({ length: dayCount }, (_, index) => {
                      const day = index + 1;
                      const dateKey = createDateKey(year, month, day);
                      const selected = dateKey === value;
                      const scrollAnchor = dateKey === (value || anchorDate);
                      const disabled = Boolean(minDate && dateKey < minDate);

                      return (
                        <button
                          key={dateKey}
                          ref={scrollAnchor ? selectedDateRef : undefined}
                          type="button"
                          aria-label={`${year}년 ${month}월 ${day}일`}
                          aria-pressed={selected}
                          disabled={disabled}
                          onClick={() => onChange(dateKey)}
                          className={`aspect-square min-w-0 rounded-full text-[11px] font-semibold transition-colors sm:text-xs ${
                            selected
                              ? "bg-[#0a84ff] text-white"
                              : "text-[#171719] hover:bg-[#ececf1]"
                          } disabled:cursor-not-allowed disabled:text-[#d1d1d6] disabled:hover:bg-transparent`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => {
          if (!isOpen) setVisibleMonth(formatCalendarMonth(value || anchorDate));
          onToggle();
        }}
        className="flex min-h-16 w-full min-w-0 cursor-pointer items-center gap-3 rounded-2xl bg-[#ececf1] px-4 text-left text-[#171719] transition-colors hover:bg-[#dfdfe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
      >
        <CalendarDays aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-[#8e8e93]">{label}</span>
          <span className="mt-0.5 block truncate text-sm font-semibold">
            {formatDatePickerValue(value)}
          </span>
        </span>
      </button>
    </div>
  );
}

function moveTodoItem(
  items: TodoItem[],
  activeId: UniqueIdentifier,
  overId: UniqueIdentifier,
) {
  const activeItem = items.find((item) => item.id === activeId);
  const overItem = items.find((item) => item.id === overId);

  if (!activeItem || !overItem) return items;

  const itemsByDate = new Map<string, TodoItem[]>();
  for (const item of items) {
    itemsByDate.set(item.date, [...(itemsByDate.get(item.date) ?? []), item]);
  }

  const sourceItems = itemsByDate.get(activeItem.date);
  const targetItems = itemsByDate.get(overItem.date);
  if (!sourceItems || !targetItems) return items;

  const sourceIndex = sourceItems.findIndex((item) => item.id === activeId);
  const overIndex = targetItems.findIndex((item) => item.id === overId);
  if (sourceIndex < 0 || overIndex < 0) return items;

  sourceItems.splice(sourceIndex, 1);
  const movedItem =
    activeItem.date === overItem.date
      ? activeItem
      : { ...activeItem, date: overItem.date };
  const targetIndex = targetItems.findIndex((item) => item.id === overId);
  const insertIndex =
    activeItem.date === overItem.date && sourceIndex < overIndex
      ? targetIndex + 1
      : targetIndex;

  targetItems.splice(insertIndex, 0, movedItem);

  return [...itemsByDate.values()].flat();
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
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.id });
  const style: CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex min-h-14 items-center gap-3 border-b border-[#e5e5ea] last:border-b-0 ${
        isDragging ? "z-10 opacity-40" : ""
      }`}
    >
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
        className="min-w-0 flex-1 cursor-pointer bg-transparent py-3 text-left"
      >
        <span
          className={`line-clamp-2 text-[17px] leading-6 ${
            item.completed ? "text-[#8e8e93] line-through" : "text-[#171719]"
          }`}
        >
          {item.title}
        </span>
        {item.description ? (
          <span className="mt-0.5 line-clamp-1 text-sm leading-5 text-[#8e8e93]">
            {item.description}
          </span>
        ) : null}
      </button>
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`${item.title} 순서 변경`}
        className="inline-flex size-10 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-[#c7c7cc] outline-none hover:bg-[#f2f2f7] hover:text-[#8e8e93] focus-visible:ring-2 focus-visible:ring-[#0a84ff] active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden className="size-5" strokeWidth={2.5} />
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
  onSave: (
    draft: Pick<TodoItem, "title" | "description" | "date" | "dueDate">,
  ) => void;
};

function TodoComposer({
  initialDate,
  item,
  onClose,
  onDelete,
  onSave,
}: ComposerProps) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [date, setDate] = useState(item?.date ?? initialDate);
  const [dueDate, setDueDate] = useState(item?.dueDate ?? "");
  const [openDatePicker, setOpenDatePicker] = useState<"start" | "due" | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("[data-date-picker]")) {
        setOpenDatePicker(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[3px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        aria-label={item ? "플랜 편집" : "새 플랜"}
        aria-modal="true"
        role="dialog"
        className="flex min-h-[72dvh] w-full max-w-[700px] flex-col overflow-hidden rounded-t-[32px] bg-[#f9f9fc] shadow-[0_-20px_60px_rgba(0,0,0,0.16)] sm:min-h-[560px] sm:max-h-[86dvh] sm:rounded-[28px] sm:shadow-2xl"
      >
        <div
          aria-hidden
          className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#d1d1d6] sm:hidden"
        />
        <header className="flex justify-end px-5 pb-3 pt-4 sm:px-7 sm:pt-6">
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#ececf1] text-[#3a3a3c] transition-colors hover:bg-[#dfdfe5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a84ff]"
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>

        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            const normalizedTitle = title.trim();
            if (!normalizedTitle) return;
            onSave({
              title: normalizedTitle,
              description: description.trim(),
              date,
              dueDate,
            });
          }}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-5 pt-3 sm:px-8 sm:pt-5">
            <label className="block">
              <span className="sr-only">플랜 제목</span>
              <input
                autoFocus
                maxLength={120}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="플랜 제목"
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
            <div className="mb-4 grid grid-cols-2 gap-3">
              <DatePickerField
                anchorDate={date}
                isOpen={openDatePicker === "start"}
                label="시작일"
                onChange={(nextDate) => {
                  setDate(nextDate);
                  if (dueDate && dueDate < nextDate) setDueDate("");
                  setOpenDatePicker(null);
                }}
                onToggle={() =>
                  setOpenDatePicker((current) => (current === "start" ? null : "start"))
                }
                value={date}
              />
              <DatePickerField
                anchorDate={date}
                isOpen={openDatePicker === "due"}
                label="마감일(선택)"
                minDate={date}
                onChange={(nextDate) => {
                  setDueDate(nextDate);
                  setOpenDatePicker(null);
                }}
                onToggle={() =>
                  setOpenDatePicker((current) => (current === "due" ? null : "due"))
                }
                value={dueDate}
              />
            </div>
            <div className="flex items-center gap-3 border-t border-[#e5e5ea] pt-4">
              {item ? (
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="h-12 min-w-24 cursor-pointer rounded-full bg-[#ff3b30] px-6 font-bold text-white transition-colors hover:bg-[#e5322a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b30]"
                >
                  삭제
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!title.trim() || !date}
                className="ml-auto h-12 min-w-24 cursor-pointer rounded-full bg-[#0a84ff] px-6 font-bold text-white transition-colors hover:bg-[#0077e6] disabled:cursor-not-allowed disabled:bg-[#dedee3] disabled:text-[#aeaeb2]"
              >
                저장
              </button>
            </div>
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
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  const saveTodo = (
    draft: Pick<TodoItem, "title" | "description" | "date" | "dueDate">,
  ) => {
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

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setItems((current) => moveTodoItem(current, active.id, over.id));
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
        <DndContext
          accessibility={DND_ACCESSIBILITY}
          collisionDetection={closestCenter}
          id="todo-list-history-dnd"
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <div className="space-y-6">
            {dateSections.map(([date, sectionItems]) => {
              const sectionCompleted = sectionItems.filter((item) => item.completed).length;
              return (
                <section key={date}>
                  <div className="flex items-center justify-between gap-4 py-2">
                    <h2 className="text-[18px] font-bold text-[#171719]">{formatDate(date)}</h2>
                    <ProgressRing completed={sectionCompleted} total={sectionItems.length} />
                  </div>
                  <SortableContext
                    id={`date-${date}`}
                    items={sectionItems.map((item) => item.id)}
                    strategy={verticalListSortingStrategy}
                  >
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
                  </SortableContext>
                </section>
              );
            })}
          </div>
        </DndContext>
      ) : (
        <DndContext
          accessibility={DND_ACCESSIBILITY}
          collisionDetection={closestCenter}
          id="todo-list-today-dnd"
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <section>
            <div className="flex items-center justify-between gap-4 py-2">
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#171719]">
                {formatDate(initialDate)}
              </h2>
              <ProgressRing completed={completedCount} total={todayItems.length} />
            </div>
            {todayItems.length ? (
              <SortableContext
                id={`date-${initialDate}`}
                items={todayItems.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
              >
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
              </SortableContext>
            ) : (
              <div className="mt-3">
                <p className="py-10 text-center text-[#8e8e93]">오늘 등록된 할 일이 없습니다.</p>
                <ul>
                  <TodoAddRow onClick={openNewComposer} />
                </ul>
              </div>
            )}
          </section>
        </DndContext>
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
