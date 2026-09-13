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
import { Check, ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, useRef, useState } from "react";

import { getBusinessTodayKey } from "@/lib/business-time";
import { TodoListPlanDialog } from "@/components/todo-list/todo-list-create-dialog";
import {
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

function formatTodaySubheading(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));

  return `${month}월 ${day}일 · ${weekday}`;
}

function createDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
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

function isScheduledForDate(item: TodoItem, date: string) {
  const dueDate = item.dueDate ?? item.date;
  return item.date <= date && date <= dueDate;
}

function TodoCalendar({
  items,
  anchorDate,
  onAnchorDateChange,
  onEdit,
}: {
  items: TodoItem[];
  anchorDate: string;
  onAnchorDateChange: (date: string) => void;
  onEdit: (item: TodoItem) => void;
}) {
  const calendarPointerStart = useRef<{ x: number; y: number } | null>(null);

  const anchor = dateFromKey(anchorDate);
  const monthStart = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1, 12));
  const monthEnd = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0, 12));
  const calendarStart = new Date(monthStart);
  calendarStart.setUTCDate(calendarStart.getUTCDate() - calendarStart.getUTCDay());
  const calendarEnd = new Date(monthEnd);
  calendarEnd.setUTCDate(calendarEnd.getUTCDate() + (6 - calendarEnd.getUTCDay()));
  const visibleDates = Array.from(
    { length: Math.round((calendarEnd.getTime() - calendarStart.getTime()) / 86_400_000) + 1 },
    (_, index) => shiftDate(keyFromDate(calendarStart), index),
  );
  const visibleWeeks = Array.from(
    { length: Math.ceil(visibleDates.length / 7) },
    (_, index) => visibleDates.slice(index * 7, index * 7 + 7),
  );
  const today = getBusinessTodayKey();

  const move = (direction: -1 | 1) => {
    onAnchorDateChange(shiftMonth(anchorDate, direction));
  };

  return (
    <section
      aria-label={`${anchor.getUTCFullYear()}년 ${anchor.getUTCMonth() + 1}월 Todo 캘린더`}
      className="min-h-full w-full touch-pan-y bg-white"
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") return;
        calendarPointerStart.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={(event) => {
        const start = calendarPointerStart.current;
        calendarPointerStart.current = null;
        if (!start || event.pointerType !== "touch") return;
        const horizontalDistance = event.clientX - start.x;
        if (Math.abs(horizontalDistance) > 42) move(horizontalDistance < 0 ? 1 : -1);
      }}
    >
      <div className="sticky top-0 z-20 bg-white">
        <div className="relative flex items-center justify-between px-3 pb-3 pt-4 sm:px-6">
          <button
            type="button"
            aria-label="이전 달"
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
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => move(1)}
            className="inline-flex size-10 items-center justify-center rounded-full text-[#171719] transition-colors hover:bg-[#f2f2f7]"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
        <div className="grid grid-cols-7 border-y border-[#e5e5ea] bg-[#fafafa] text-center text-[15px] font-semibold text-[#8e8e93]">
          {CALENDAR_WEEKDAYS.map((weekday, index) => (
            <div
              className={`border-r border-[#e5e5ea] py-2.5 last:border-r-0 ${
                index === 0 ? "text-[#ff3b30]" : index === 6 ? "text-[#0a84ff]" : ""
              }`}
              key={weekday}
            >
              {weekday}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div role="grid">
          {visibleWeeks.map((weekDates) => {
              const weekStartDate = weekDates[0];
              const weekEndDate = weekDates[weekDates.length - 1];
              const bars = items
                .flatMap((item) => {
                  const dueDate = item.dueDate ?? item.date;
                  if (item.date > weekEndDate || dueDate < weekStartDate) return [];

                  const start = item.date < weekStartDate ? 0 : weekDates.indexOf(item.date);
                  const end = dueDate > weekEndDate ? 6 : weekDates.indexOf(dueDate);
                  return [{ dueDate, end, item, start, startDate: item.date }];
                })
                .sort((left, right) => left.start - right.start || right.end - left.end);
              const positionBars = (group: typeof bars, laneOffset: number) => {
                const laneEnds: number[] = [];
                const positioned = group.map((bar) => {
                  let lane = laneEnds.findIndex((end) => end < bar.start);
                  if (lane < 0) lane = laneEnds.length;
                  laneEnds[lane] = bar.end;
                  return { ...bar, lane: lane + laneOffset };
                });
                return { laneCount: laneEnds.length, positioned };
              };
              const activeBars = positionBars(
                bars.filter(({ item }) => !item.completed),
                0,
              );
              const completedBars = positionBars(
                bars.filter(({ item }) => item.completed),
                activeBars.laneCount,
              );
              const positionedBars = [...activeBars.positioned, ...completedBars.positioned];
              const laneCount = activeBars.laneCount + completedBars.laneCount;
              const rowHeight = Math.max(128, 48 + laneCount * 26 + 8);

              return (
                <div
                  className="relative grid grid-cols-7"
                  key={weekStartDate}
                  role="row"
                  style={{ minHeight: `${rowHeight}px` }}
                >
                  {weekDates.map((dateKey, index) => {
                    const date = dateFromKey(dateKey);
                    const outsideMonth = date.getUTCMonth() !== anchor.getUTCMonth();
                    const isToday = dateKey === today;

                    return (
                      <div
                        aria-label={formatDate(dateKey)}
                        className={`h-full border-b border-r border-[#e5e5ea] p-2 ${
                          index === 6 ? "border-r-0" : ""
                        } ${outsideMonth ? "bg-[#fafafa]" : "bg-white"} ${
                          isToday ? "ring-1 ring-inset ring-[#ff3b30]/40" : ""
                        }`}
                        key={dateKey}
                        role="gridcell"
                      >
                        <time
                          dateTime={dateKey}
                          className={`inline-flex h-7 items-center justify-center text-[15px] font-bold ${
                            outsideMonth ? "text-[#c7c7cc]" : "text-[#3a3a3c]"
                          }`}
                        >
                          {date.getUTCDate()}
                        </time>
                      </div>
                    );
                  })}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-10 grid grid-cols-7"
                    style={{ gridAutoRows: "24px", rowGap: "2px" }}
                  >
                    {positionedBars.map(({ dueDate, end, item, lane, start, startDate }) => {
                      const startsThisWeek = startDate >= weekStartDate;
                      const endsThisWeek = dueDate <= weekEndDate;
                      const showTitle =
                        startsThisWeek ||
                        (weekStartDate === visibleDates[0] && startDate < weekStartDate);

                      return (
                        <button
                          type="button"
                          aria-label={`${item.title} 편집`}
                          className={`pointer-events-auto mx-1 min-w-0 truncate px-2 text-left text-[11px] font-semibold leading-6 shadow-sm transition-[filter] hover:brightness-95 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#171719] ${
                            startsThisWeek ? "rounded-l-md" : "rounded-l-none"
                          } ${endsThisWeek ? "rounded-r-md" : "rounded-r-none"} ${
                            item.completed
                              ? "bg-[#c7c7cc] text-[#636366] line-through"
                              : "bg-[#0a84ff] text-white"
                          }`}
                          key={`${weekStartDate}-${item.todoId}`}
                          onClick={() => onEdit(item)}
                          style={{
                            gridColumn: `${start + 1} / span ${end - start + 1}`,
                            gridRow: lane + 1,
                          }}
                          title={item.title}
                        >
                          {showTitle ? item.title : <span className="sr-only">{item.title}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
          })}
        </div>
      </div>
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

function TodoRow({
  item,
  onEdit,
  onToggle,
}: {
  item: TodoItem;
  onEdit: (item: TodoItem) => void;
  onToggle: (todoId: number) => void;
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
      {item.dueDate ? (
        <span className="shrink-0 text-right text-[10px] font-medium leading-4 text-[#8e8e93] sm:text-xs sm:leading-5">
          마감 : {item.dueDate.replaceAll("-", ".")}
        </span>
      ) : null}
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

export function TodoListPage({
  initialDate,
  initialItems,
  pagination,
  view,
}: {
  initialDate: string;
  initialItems: TodoItem[];
  pagination?: TodoPageResponse;
  view: "calendar" | "history" | "today";
}) {
  const [items, setItems] = useState(initialItems);
  const [sourceItems, setSourceItems] = useState(initialItems);
  if (sourceItems !== initialItems) {
    setSourceItems(initialItems);
    setItems(initialItems);
  }
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [calendarAnchorDate, setCalendarAnchorDate] = useState(initialDate);
  const router = useRouter();
  const calendarView = view === "calendar";
  const todayView = view === "today";
  const historyView = view === "history";

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const historyDateSections = (() => {
    const groups = new Map<string, TodoItem[]>();
    for (const item of items) {
      groups.set(item.date, [...(groups.get(item.date) ?? []), item]);
    }
    return [...groups.entries()];
  })();
  const todayItems = items
    .filter((item) => isScheduledForDate(item, initialDate))
    .sort((left, right) => left.position - right.position);

  const openEditComposer = (item: TodoItem) => {
    setEditingItem(item);
  };

  const closeComposer = () => {
    setEditingItem(null);
  };

  const toggleTodo = async (todoId: number) => {
    const currentItem = items.find((item) => item.todoId === todoId);
    if (!currentItem) return;
    const updated = await updateTodoCompletion(todoId, !currentItem.completed);
    setItems((current) => current.map((item) => (item.todoId === todoId ? updated : item)));
    router.refresh();
  };

  const saveTodo = async (draft: TodoDraft) => {
    if (!editingItem) return;
    const updated = await updateTodo(editingItem.todoId, draft);
    setItems((current) =>
      current.map((item) => (item.todoId === editingItem.todoId ? updated : item)),
    );
    if (calendarView) setCalendarAnchorDate(draft.date);
  };

  const removeTodo = async (todoId: number) => {
    await deleteTodo(todoId);
    setItems((current) => current.filter((item) => item.todoId !== todoId));
    if (!calendarView && pagination && items.length === 1 && pagination.page > 0) {
      router.push(`/todolist/history?page=${pagination.page - 1}`);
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
    <div
      className={
        calendarView
          ? "relative min-h-full w-full"
          : todayView
            ? "relative mx-auto w-full max-w-[740px] px-5 pb-[max(6.5rem,calc(5.5rem+env(safe-area-inset-bottom)))] pt-10 sm:pt-14"
            : "relative mx-auto w-full max-w-[740px] px-5 pb-[max(6.5rem,calc(5.5rem+env(safe-area-inset-bottom)))] pt-10 sm:pt-14"
      }
    >
      {!calendarView ? (
        <header className="mb-10 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-[#171719]">
              {todayView ? "오늘" : "목록"}
            </h1>
            {todayView ? (
              <p className="mt-2 text-[15px] font-medium text-[#8e8e93]">
                {formatTodaySubheading(initialDate)}
              </p>
            ) : null}
          </div>
        </header>
      ) : null}

      {calendarView ? (
        <TodoCalendar
          anchorDate={calendarAnchorDate}
          items={items}
          onAnchorDateChange={setCalendarAnchorDate}
          onEdit={openEditComposer}
        />
      ) : (
        <DndContext
          accessibility={DND_ACCESSIBILITY}
          collisionDetection={closestCenter}
          id={todayView ? "todo-list-today-dnd" : "todo-list-history-dnd"}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          {todayView ? (
            todayItems.length ? (
              <SortableContext
                id="todo-today"
                items={todayItems.map((item) => item.todoId)}
                strategy={verticalListSortingStrategy}
              >
                <ul className="rounded-2xl bg-white">
                  {todayItems.map((item) => (
                    <TodoRow
                      item={item}
                      key={item.todoId}
                      onEdit={openEditComposer}
                      onToggle={toggleTodo}
                    />
                  ))}
                </ul>
              </SortableContext>
            ) : (
              <p className="rounded-2xl bg-[#f7f7f9] px-5 py-8 text-center text-sm font-medium text-[#8e8e93]">
                오늘 예정된 Todo가 없습니다.
              </p>
            )
          ) : items.length ? (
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
                    <ul className="rounded-2xl bg-white">
                      {sectionItems.map((item) => (
                        <TodoRow
                          item={item}
                          key={item.todoId}
                          onEdit={openEditComposer}
                          onToggle={toggleTodo}
                        />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </SortableContext>
          ) : (
            <p className="rounded-2xl bg-[#f7f7f9] px-5 py-8 text-center text-sm font-medium text-[#8e8e93]">
              등록된 Todo가 없습니다.
            </p>
          )}
          {historyView && pagination && pagination.totalPages > 1 ? (
            <nav aria-label="날짜 있는 Todo 페이지" className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: pagination.totalPages }, (_, index) => (
                <Link
                  aria-current={index === pagination.page ? "page" : undefined}
                  className={`inline-flex size-9 items-center justify-center rounded-full text-sm font-bold ${
                    index === pagination.page
                      ? "bg-[#171719] text-white"
                      : "text-[#8e8e93] hover:bg-[#f2f2f7]"
                  }`}
                  href={`/todolist/history?page=${index}`}
                  key={index}
                >
                  {index + 1}
                </Link>
              ))}
            </nav>
          ) : null}
        </DndContext>
      )}

      {editingItem ? (
        <TodoListPlanDialog
          initialDate={initialDate}
          item={editingItem}
          onClose={closeComposer}
          onDelete={removeTodo}
          onSave={saveTodo}
        />
      ) : null}
    </div>
  );
}
