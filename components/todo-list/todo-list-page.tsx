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
import { CalendarDays, Check, ChevronLeft, ChevronRight, GripVertical, List, Minus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";

import { getBusinessTodayKey } from "@/lib/business-time";
import {
  createTodo,
  deleteTodo,
  updateTodo,
  updateTodoCompletion,
  updateTodoOrder,
} from "@/lib/todo-list/api";
import type { TodoDraft, TodoItem, TodoPageResponse } from "@/lib/todo-list/types";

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

function formatDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));

  return `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} ${weekday}`;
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
  const months = (() => createCalendarMonths(value || anchorDate))();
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

const CALENDAR_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;

function dateFromKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function keyFromDate(date: Date) {
  return createDateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function shiftDate(dateKey: string, days: number) {
  const date = dateFromKey(dateKey);
  date.setUTCDate(date.getUTCDate() + days);
  return keyFromDate(date);
}

function startOfWeek(dateKey: string) {
  const date = dateFromKey(dateKey);
  date.setUTCDate(date.getUTCDate() - date.getUTCDay());
  return keyFromDate(date);
}

function shiftMonth(dateKey: string, months: number) {
  const date = dateFromKey(dateKey);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0, 12),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return keyFromDate(date);
}

function appearsOnDate(item: TodoItem, date: string) {
  if (!item.date) return false;
  const dueDate = item.dueDate ?? item.date;
  return item.date <= date && date <= dueDate;
}

function TodoCalendar({
  items,
  selectedDate,
  anchorDate,
  onSelectDate,
  onAnchorDateChange,
}: {
  items: TodoItem[];
  selectedDate: string;
  anchorDate: string;
  onSelectDate: (date: string) => void;
  onAnchorDateChange: (date: string) => void;
}) {
  const [monthView, setMonthView] = useState(false);
  const pointerStartY = useRef<number | null>(null);
  const draggedHandle = useRef(false);
  const calendarBodyRef = useRef<HTMLDivElement>(null);
  const calendarPointerStart = useRef<{ x: number; y: number } | null>(null);

  const anchor = dateFromKey(anchorDate);
  const monthStart = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1, 12));
  const monthEnd = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0, 12));
  const calendarStart = new Date(monthStart);
  calendarStart.setUTCDate(calendarStart.getUTCDate() - calendarStart.getUTCDay());
  const calendarEnd = new Date(monthEnd);
  calendarEnd.setUTCDate(calendarEnd.getUTCDate() + (6 - calendarEnd.getUTCDay()));
  const weekStart = startOfWeek(anchorDate);
  const visibleDates = monthView
    ? Array.from(
        { length: Math.round((calendarEnd.getTime() - calendarStart.getTime()) / 86_400_000) + 1 },
        (_, index) => shiftDate(keyFromDate(calendarStart), index),
      )
    : Array.from({ length: 7 }, (_, index) => shiftDate(weekStart, index));
  const visibleWeeks = Array.from(
    { length: Math.ceil(visibleDates.length / 7) },
    (_, index) => visibleDates.slice(index * 7, index * 7 + 7),
  );

  const animateCalendar = (direction: -1 | 1) => {
    requestAnimationFrame(() => {
      calendarBodyRef.current?.animate(
        [
          { opacity: 0, transform: `translateX(${direction * 18}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  };

  const move = (direction: -1 | 1) => {
    animateCalendar(direction);
    onAnchorDateChange(
      monthView ? shiftMonth(anchorDate, direction) : shiftDate(anchorDate, direction * 7),
    );
  };

  const moveToToday = () => {
    const today = getBusinessTodayKey();
    animateCalendar(today >= anchorDate ? 1 : -1);
    onSelectDate(today);
    onAnchorDateChange(today);
  };

  return (
    <section
      className="mb-8 touch-pan-y overflow-hidden rounded-3xl border border-[#e5e5ea] bg-white shadow-[0_8px_28px_rgba(0,0,0,0.06)]"
      onPointerDown={(event) => {
        if (event.target instanceof Element && event.target.closest("[data-calendar-resize]")) return;
        if (event.pointerType !== "touch") return;
        calendarPointerStart.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={(event) => {
        if (event.target instanceof Element && event.target.closest("[data-calendar-resize]")) return;
        const start = calendarPointerStart.current;
        calendarPointerStart.current = null;
        if (!start || event.pointerType !== "touch") return;
        const horizontalDistance = event.clientX - start.x;
        if (Math.abs(horizontalDistance) > 42) move(horizontalDistance < 0 ? 1 : -1);
      }}
    >
      <div className="relative flex items-center justify-between px-3 pb-3 pt-4 sm:px-6">
        <button
          type="button"
          aria-label={monthView ? "이전 달" : "이전 주"}
          onClick={() => move(-1)}
          className="inline-flex size-10 items-center justify-center rounded-full text-[#171719] transition-colors hover:bg-[#f2f2f7]"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div className="absolute left-1/2 -translate-x-1/2 text-center">
          <h2 className="text-[15px] font-bold text-[#171719] sm:text-[17px]">
            {anchor.getUTCFullYear()}년 {anchor.getUTCMonth() + 1}월
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={moveToToday}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-[#f2f2f7] px-2.5 text-[11px] font-bold text-[#3a3a3c] transition-colors hover:bg-[#e5e5ea] sm:h-8 sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <CalendarDays aria-hidden className="size-3 sm:size-3.5" />
            오늘
          </button>
          <div className="hidden items-center gap-2 text-[10px] font-semibold text-[#8e8e93] sm:flex">
            <span className="inline-flex items-center gap-1">
              <span aria-hidden className="size-2 rounded-full bg-[#0a84ff]" />
              <span className="hidden sm:inline">진행</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span aria-hidden className="size-2 rounded-full bg-[#c7c7cc]" />
              <span className="hidden sm:inline">완료</span>
            </span>
          </div>
          <button
            type="button"
            aria-label={monthView ? "다음 달" : "다음 주"}
            onClick={() => move(1)}
            className="inline-flex size-10 items-center justify-center rounded-full text-[#171719] transition-colors hover:bg-[#f2f2f7]"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-y border-[#eeeeF2] bg-[#fafafa] px-3 py-2 text-center text-xs font-semibold text-[#8e8e93] sm:px-5">
        {CALENDAR_WEEKDAYS.map((weekday, index) => (
          <span className={index === 0 ? "text-[#ff3b30]" : index === 6 ? "text-[#0a84ff]" : undefined} key={weekday}>
            {weekday}
          </span>
        ))}
      </div>

      <div
        ref={calendarBodyRef}
        className="space-y-3 px-3 py-3 sm:px-5"
      >
        {visibleWeeks.map((weekDates) => {
          const weekStartDate = weekDates[0];
          const weekEndDate = weekDates[weekDates.length - 1];
          const bars = items
            .flatMap((item) => {
              if (!item.date) return [];
              const dueDate = item.dueDate ?? item.date;
              const visibleStartDate = item.date;
              const visibleDueDate = dueDate;
              if (visibleStartDate > weekEndDate || visibleDueDate < weekStartDate) return [];
              return [{
                item,
                start:
                  visibleStartDate < weekStartDate
                    ? 0
                    : weekDates.indexOf(visibleStartDate),
                end:
                  visibleDueDate > weekEndDate
                    ? weekDates.length - 1
                    : weekDates.indexOf(visibleDueDate),
              }];
            })
            .sort((left, right) => left.start - right.start || right.end - left.end);
          const laneEnds: number[] = [];
          const positionedBars = bars.map((bar) => {
            let lane = laneEnds.findIndex((end) => end < bar.start);
            if (lane < 0) lane = laneEnds.length;
            laneEnds[lane] = bar.end;
            return { ...bar, lane };
          });
          const barHeight = 4;

          return (
            <div key={weekStartDate}>
              <div className="grid grid-cols-7">
                {weekDates.map((dateKey) => {
                  const date = dateFromKey(dateKey);
                  const selected = dateKey === selectedDate;
                  const outsideMonth = monthView && date.getUTCMonth() !== anchor.getUTCMonth();
                  return (
                    <button
                      type="button"
                      aria-label={formatDate(dateKey)}
                      aria-pressed={selected}
                      key={dateKey}
                      onClick={() => {
                        onSelectDate(dateKey);
                        onAnchorDateChange(dateKey);
                      }}
                      className={`mx-auto flex min-h-10 w-full max-w-16 items-center justify-center rounded-2xl transition-colors ${
                        selected
                          ? "bg-[#636366] text-white"
                          : outsideMonth
                            ? "text-[#c7c7cc] hover:bg-[#f2f2f7]"
                            : "text-[#171719] hover:bg-[#f2f2f7]"
                      }`}
                    >
                      <span className="text-sm font-bold">{date.getUTCDate()}</span>
                    </button>
                  );
                })}
              </div>
              <div
                className="mt-1 grid grid-cols-7 gap-x-0.5"
                style={{
                  gridAutoRows: `${barHeight}px`,
                  rowGap: "2px",
                }}
              >
                {positionedBars.map(({ item, start, end, lane }) => (
                  <span
                    aria-label={`${item.title}: ${item.date}부터 ${item.dueDate ?? item.date}까지`}
                    className="group relative min-w-0"
                    key={item.todoId}
                    style={{
                      gridColumn: `${start + 1} / span ${end - start + 1}`,
                      gridRow: lane + 1,
                    }}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: item.completed ? "#c7c7cc" : "#0a84ff" }}
                    />
                    <span className="pointer-events-none absolute left-0 top-[calc(100%+4px)] z-20 hidden w-max max-w-44 rounded-md bg-[#171719] px-2 py-1 text-[10px] font-semibold text-white shadow-lg group-hover:block">
                      {item.title}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        data-calendar-resize
        aria-label={monthView ? "주간 캘린더로 접기" : "월간 캘린더로 펼치기"}
        aria-expanded={monthView}
        onClick={() => {
          if (draggedHandle.current) {
            draggedHandle.current = false;
            return;
          }
          setMonthView((current) => !current);
        }}
        onPointerDown={(event) => {
          pointerStartY.current = event.clientY;
          draggedHandle.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (pointerStartY.current === null) return;
          const distance = event.clientY - pointerStartY.current;
          if (Math.abs(distance) > 24) {
            draggedHandle.current = true;
            setMonthView(distance > 0);
          }
          pointerStartY.current = null;
        }}
        className="flex h-9 w-full cursor-ns-resize items-center justify-center border-t border-[#eeeeF2] text-[#8e8e93] transition-colors hover:bg-[#f8f8fa] hover:text-[#171719]"
      >
        <Minus aria-hidden className="h-5 w-8" strokeWidth={2.5} />
      </button>
    </section>
  );
}

function moveTodoItem(
  items: TodoItem[],
  activeId: UniqueIdentifier,
  overId: UniqueIdentifier,
) {
  const activeItem = items.find((item) => item.todoId === activeId);
  const overItem = items.find((item) => item.todoId === overId);

  if (!activeItem || !overItem || activeItem.date !== overItem.date) return items;

  const itemsByDate = new Map<string | null, TodoItem[]>();
  for (const item of items) {
    itemsByDate.set(item.date, [...(itemsByDate.get(item.date) ?? []), item]);
  }

  const sourceItems = itemsByDate.get(activeItem.date);
  const targetItems = itemsByDate.get(overItem.date);
  if (!sourceItems || !targetItems) return items;

  const sourceIndex = sourceItems.findIndex((item) => item.todoId === activeId);
  const overIndex = targetItems.findIndex((item) => item.todoId === overId);
  if (sourceIndex < 0 || overIndex < 0) return items;

  sourceItems.splice(sourceIndex, 1);
  const movedItem = activeItem;
  const targetIndex = targetItems.findIndex((item) => item.todoId === overId);
  const insertIndex =
    activeItem.date === overItem.date && sourceIndex < overIndex
      ? targetIndex + 1
      : targetIndex;

  targetItems.splice(insertIndex, 0, movedItem);

  return [...itemsByDate.values()].flatMap((dateItems) =>
    dateItems.map((item, position) => ({ ...item, position })),
  );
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
  isCompleting = false,
  showStartDate = false,
}: {
  item: TodoItem;
  onEdit: (item: TodoItem) => void;
  onToggle: (todoId: number) => void;
  isCompleting?: boolean;
  showStartDate?: boolean;
}) {
  const overdue = !item.completed && Boolean(item.dueDate && item.dueDate < getBusinessTodayKey());
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: item.todoId });
  const style: CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition: isCompleting ? "opacity 1500ms ease, transform 1500ms ease" : transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex min-h-14 items-center gap-3 border-b border-[#e5e5ea] last:border-b-0 transition-all duration-[1500ms] ${
        isCompleting ? "-translate-y-1 opacity-0" : ""
      } ${
        isDragging ? "z-10 opacity-40" : ""
      }`}
    >
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          aria-label={`${item.title} ${item.completed ? "완료됨" : "미완료"}`}
          aria-pressed={item.completed}
          onClick={() => onToggle(item.todoId)}
          className={`inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
            item.completed
              ? "border-[#0a84ff] bg-[#0a84ff] text-white"
              : "border-[#8e8e93] bg-white text-transparent hover:border-[#0a84ff]"
          }`}
        >
          <Check aria-hidden className="size-4" strokeWidth={3} />
        </button>
      </div>
      <button
        type="button"
        onClick={() => onEdit(item)}
        className="min-w-0 flex-1 cursor-pointer bg-transparent py-3 text-left"
      >
        <span className="flex items-center gap-2">
          <span
            className={`min-w-0 flex-1 line-clamp-2 text-[17px] leading-6 ${
              item.completed ? "text-[#8e8e93] line-through" : "text-[#171719]"
            }`}
          >
            {item.title}
          </span>
          {item.completed ? (
            <span className="shrink-0 rounded-full bg-[#e8f3ff] px-2 py-0.5 text-xs font-bold text-[#0a84ff]">
              완료
            </span>
          ) : null}
          {overdue ? (
            <span className="shrink-0 rounded-full bg-[#fff0ee] px-2 py-0.5 text-xs font-bold text-[#ff3b30]">
              기한 지남
            </span>
          ) : null}
        </span>
        {item.description ? (
          <span className="mt-0.5 line-clamp-1 text-sm leading-5 text-[#8e8e93]">
            {item.description}
          </span>
        ) : null}
      </button>
      <div className="shrink-0 text-right text-[10px] font-medium leading-4 text-[#8e8e93] sm:text-xs sm:leading-5">
        <span className="block">
          {!item.date
            ? "날짜 미정"
            : showStartDate
              ? `${item.date} ~ ${item.dueDate ?? item.date}`
              : `${item.dueDate ?? item.date}까지`}
        </span>
      </div>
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

type ComposerProps = {
  initialDate: string;
  item: TodoItem | null;
  onClose: () => void;
  onDelete: (todoId: number) => void;
  onSave: (draft: TodoDraft) => void;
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
  const [date, setDate] = useState(item?.date ?? "");
  const [dueDate, setDueDate] = useState(item?.dueDate ?? "");
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openDueDatePicker, setOpenDueDatePicker] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("[data-date-picker]")) {
        setOpenDatePicker(false);
        setOpenDueDatePicker(false);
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
              date: date || null,
              dueDate: dueDate || null,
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
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <DatePickerField
                    anchorDate={date || initialDate}
                    isOpen={openDatePicker}
                    label="시작일"
                    onChange={(nextDate) => {
                      setDate(nextDate);
                      if (dueDate === date || dueDate < nextDate) setDueDate(nextDate);
                      setOpenDatePicker(false);
                    }}
                    onToggle={() => {
                      if (!date) setDate(getBusinessTodayKey());
                      setOpenDatePicker((current) => !current);
                      setOpenDueDatePicker(false);
                    }}
                    value={date}
                  />
                </div>
                <button
                  type="button"
                  aria-pressed={!date}
                  className={`mt-1 h-11 shrink-0 rounded-xl px-3 text-xs font-bold transition-colors ${
                    !date
                      ? "bg-[#171719] text-white"
                      : "bg-[#ececf1] text-[#636366] hover:bg-[#dedee3]"
                  }`}
                  onClick={() => {
                    setDate("");
                    setDueDate("");
                    setOpenDatePicker(false);
                    setOpenDueDatePicker(false);
                  }}
                >
                  날짜 미정
                </button>
              </div>
              {date ? <DatePickerField
                anchorDate={date}
                isOpen={openDueDatePicker}
                label="마감일 *"
                minDate={date}
                onChange={(nextDate) => {
                  setDueDate(nextDate);
                  setOpenDueDatePicker(false);
                }}
                onToggle={() => {
                  setOpenDueDatePicker((current) => !current);
                  setOpenDatePicker(false);
                }}
                value={dueDate}
              /> : null}
            </div>
            <div className="flex items-center gap-3 border-t border-[#e5e5ea] pt-4">
              {item ? (
                <button
                  type="button"
                  onClick={() => onDelete(item.todoId)}
                  className="h-12 min-w-24 cursor-pointer rounded-full bg-[#ff3b30] px-6 font-bold text-white transition-colors hover:bg-[#e5322a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b30]"
                >
                  삭제
                </button>
              ) : null}
              <button
                type="submit"
                disabled={!title.trim() || Boolean(date && !dueDate)}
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
  initialItems,
  pagination,
  historyKind = "scheduled",
  view,
}: {
  initialDate: string;
  initialItems: TodoItem[];
  pagination?: TodoPageResponse;
  historyKind?: "scheduled" | "undated";
  view: "calendar" | "history";
}) {
  const [items, setItems] = useState(initialItems);
  const [sourceItems, setSourceItems] = useState(initialItems);
  if (sourceItems !== initialItems) {
    setSourceItems(initialItems);
    setItems(initialItems);
  }
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [completingUndatedIds, setCompletingUndatedIds] = useState<Set<number>>(new Set());
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [calendarAnchorDate, setCalendarAnchorDate] = useState(initialDate);
  const router = useRouter();
  const calendarView = view === "calendar";

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const calendarItems = items
    .filter((item) => appearsOnDate(item, selectedDate))
    .sort((left, right) => (left.date ?? "").localeCompare(right.date ?? "") || left.position - right.position);
  const undatedItems = items
    .filter((item) => !item.date && (!item.completed || completingUndatedIds.has(item.todoId)))
    .sort((left, right) => left.position - right.position);
  const calendarDateSections = (() => {
    const groups = new Map<string, TodoItem[]>();
    for (const item of calendarItems) {
      if (item.date) groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
    }
    return [...groups.entries()];
  })();
  const historyDateSections = (() => {
    const groups = new Map<string, TodoItem[]>();
    for (const item of items) {
      if (item.date) groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
    }
    return [...groups.entries()];
  })();
  const historyUndatedItems = items.filter((item) => !item.date);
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

  const toggleTodo = async (todoId: number) => {
    const currentItem = items.find((item) => item.todoId === todoId);
    if (!currentItem) return;
    const updated = await updateTodoCompletion(todoId, !currentItem.completed);
    const animateUndatedCompletion = calendarView && !currentItem.date && !currentItem.completed;
    if (animateUndatedCompletion) {
      setCompletingUndatedIds((current) => new Set(current).add(todoId));
    }
    setItems((current) => current.map((item) => (item.todoId === todoId ? updated : item)));
    if (animateUndatedCompletion) {
      window.setTimeout(() => {
        setCompletingUndatedIds((current) => {
          const next = new Set(current);
          next.delete(todoId);
          return next;
        });
        router.refresh();
      }, 1500);
      return;
    }
    router.refresh();
  };

  const saveTodo = async (draft: TodoDraft) => {
    if (editingItem) {
      const updated = await updateTodo(editingItem.todoId, draft);
      setItems((current) =>
        current.map((item) => (item.todoId === editingItem.todoId ? updated : item)),
      );
    } else {
      const created = await createTodo(draft);
      setItems((current) => [...current, created]);
    }
    if (calendarView && draft.date) {
      setSelectedDate(draft.date);
      setCalendarAnchorDate(draft.date);
    }
    closeComposer();
  };

  const removeTodo = async (todoId: number) => {
    await deleteTodo(todoId);
    setItems((current) => current.filter((item) => item.todoId !== todoId));
    closeComposer();
    if (!calendarView && pagination && items.length === 1 && pagination.page > 0) {
      router.push(`${historyKind === "undated" ? "/todolist/history/undated" : "/todolist/history"}?page=${pagination.page - 1}`);
      return;
    }
    router.refresh();
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const nextItems = moveTodoItem(items, active.id, over.id);
    setItems(nextItems);
    void updateTodoOrder(nextItems).catch(() => setItems(items));
  };

  return (
    <div className="relative mx-auto min-h-[calc(100dvh-52px)] w-full max-w-[740px] px-5 pb-32 pt-10 sm:pt-14">
      <header className="mb-10 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-[#171719]">
            {calendarView ? "캘린더" : historyKind === "undated" ? "날짜 미정 목록" : "날짜 별 목록"}
          </h1>
        </div>
        {calendarView ? (
          <Link
            aria-label="전체 목록 보기"
            href="/todolist/history"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-[#171719] hover:bg-[#f2f2f7]"
          >
            <List aria-hidden className="size-6" />
          </Link>
        ) : (
          <div className="flex items-center gap-1">
            <Link
              href={historyKind === "undated" ? "/todolist/history" : "/todolist/history/undated"}
              className="rounded-full px-3 py-2 text-xs font-bold text-[#636366] hover:bg-[#f2f2f7]"
            >
              {historyKind === "undated" ? "날짜 별" : "날짜 미정"}
            </Link>
            <Link
              aria-label="캘린더 보기"
              href="/todolist"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-[#171719] hover:bg-[#f2f2f7]"
            >
              <CalendarDays aria-hidden className="size-6" />
            </Link>
          </div>
        )}
      </header>

      {calendarView ? (
        <DndContext
          accessibility={DND_ACCESSIBILITY}
          collisionDetection={closestCenter}
          id="todo-list-calendar-dnd"
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <div className="flex items-center justify-between gap-4 py-2">
            <h2 className="text-[18px] font-bold text-[#171719]">
              {formatDate(selectedDate)}
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-[#8e8e93]">진행률</span>
              <ProgressRing
                completed={calendarItems.filter((item) => item.completed).length}
                total={calendarItems.length}
              />
            </div>
          </div>
          <TodoCalendar
            anchorDate={calendarAnchorDate}
            items={items}
            selectedDate={selectedDate}
            onAnchorDateChange={setCalendarAnchorDate}
            onSelectDate={setSelectedDate}
          />
          <button
            type="button"
            onClick={openNewComposer}
            className="mb-3 flex min-h-14 w-full items-center justify-center rounded-2xl bg-[#f2f2f7] px-5 text-sm font-bold text-[#0a84ff] transition-colors hover:bg-[#e5e5ea]"
          >
            새 Todo 추가
          </button>
          <section>
            {calendarItems.length || undatedItems.length ? (
              <div className="mt-3 space-y-6">
                {calendarDateSections.map(([date, sectionItems]) => {
                  return (
                    <section key={date}>
                      <h3 className="px-1 text-sm font-bold text-[#171719]">{formatDate(date)}</h3>
                      <SortableContext
                        id={`date-${date}`}
                        items={sectionItems.map((item) => item.todoId)}
                        strategy={verticalListSortingStrategy}
                      >
                        <ul className="mt-2">
                          {sectionItems.map((item) => (
                            <TodoRow
                              item={item}
                              key={item.todoId}
                              onEdit={openEditComposer}
                              onToggle={toggleTodo}
                            />
                          ))}
                        </ul>
                      </SortableContext>
                    </section>
                  );
                })}
                {undatedItems.length ? (
                  <section>
                    <h3 className="px-1 text-sm font-bold text-[#171719]">날짜 미정</h3>
                    <SortableContext
                      id="date-undated"
                      items={undatedItems.map((item) => item.todoId)}
                      strategy={verticalListSortingStrategy}
                    >
                      <ul className="mt-2">
                        {undatedItems.map((item) => (
                          <TodoRow
                            item={item}
                            key={item.todoId}
                            onEdit={openEditComposer}
                            onToggle={toggleTodo}
                            isCompleting={completingUndatedIds.has(item.todoId)}
                          />
                        ))}
                      </ul>
                    </SortableContext>
                  </section>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-[#f7f7f9] px-5 py-8 text-center text-sm font-medium text-[#8e8e93]">
                이 날짜의 Todo가 없습니다.
              </p>
            )}
          </section>
        </DndContext>
      ) : (
        <DndContext
          accessibility={DND_ACCESSIBILITY}
          collisionDetection={closestCenter}
          id="todo-list-today-dnd"
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          {items.length ? (
            <SortableContext
              id="todo-history"
              items={items.map((item) => item.todoId)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-7">
                {historyDateSections.map(([date, sectionItems]) => (
                  <section key={date}>
                    <div className="sticky top-0 z-10 -mx-1 px-1 py-2">
                      <h2 className="text-sm font-extrabold text-[#171719]">{formatDate(date)}</h2>
                    </div>
                    <ul className="rounded-2xl bg-white px-4">
                      {sectionItems.map((item) => (
                        <TodoRow
                          item={item}
                          key={item.todoId}
                          onEdit={openEditComposer}
                          onToggle={toggleTodo}
                          showStartDate
                        />
                      ))}
                    </ul>
                  </section>
                ))}
                {historyUndatedItems.length ? (
                  <section>
                    <div className="sticky top-0 z-10 -mx-1 px-1 py-2">
                      <h2 className="text-sm font-extrabold text-[#171719]">날짜 미정</h2>
                    </div>
                    <ul className="rounded-2xl bg-white px-4">
                      {historyUndatedItems.map((item) => (
                        <TodoRow
                          item={item}
                          key={item.todoId}
                          onEdit={openEditComposer}
                          onToggle={toggleTodo}
                          showStartDate
                        />
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            </SortableContext>
          ) : (
            <p className="rounded-2xl bg-[#f7f7f9] px-5 py-8 text-center text-sm font-medium text-[#8e8e93]">
              등록된 Todo가 없습니다.
            </p>
          )}
          {pagination && pagination.totalPages > 1 ? (
            <nav aria-label="날짜 있는 Todo 페이지" className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: pagination.totalPages }, (_, index) => (
                <Link
                  aria-current={index === pagination.page ? "page" : undefined}
                  className={`inline-flex size-9 items-center justify-center rounded-full text-sm font-bold ${
                    index === pagination.page
                      ? "bg-[#171719] text-white"
                      : "text-[#8e8e93] hover:bg-[#f2f2f7]"
                  }`}
                  href={`${historyKind === "undated" ? "/todolist/history/undated" : "/todolist/history"}?page=${index}`}
                  key={index}
                >
                  {index + 1}
                </Link>
              ))}
            </nav>
          ) : null}
        </DndContext>
      )}

      {composerOpen ? (
        <TodoComposer
          initialDate={calendarView ? selectedDate : initialDate}
          item={editingItem}
          onClose={closeComposer}
          onDelete={removeTodo}
          onSave={saveTodo}
        />
      ) : null}
    </div>
  );
}
