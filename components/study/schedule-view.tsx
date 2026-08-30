"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ArrowUpRight, ChevronRight, Plus, Trash2 } from "lucide-react";

import { ScheduleChatComposer } from "./schedule-chat-composer";
import { StudyContentHeader } from "./study-content-header";
import { Modal } from "@/components/ui/modal";
import {
  COLUMNS,
  EMPTY_ROW,
  formatDay,
  formatWeekRange,
  parseSchedule,
  serializeSchedule,
  sortRows,
  shiftWeek,
  sortWeeks,
  weekEndOf,
  weekDays,
  type ProblemField,
  type ProblemRow,
  type ScheduleWeek,
} from "@/lib/study/schedule";

const CELL =
  "w-full bg-transparent px-2.5 py-[7px] text-[13px] leading-5 text-code-fg outline-none focus:outline-none focus-visible:outline-none placeholder:text-code-line";
const TD =
  "border border-code-border p-0 align-middle transition-colors focus-within:bg-code-raised/50 focus-within:shadow-[inset_0_0_0_1px_var(--color-accent-soft)]";

function defaultWeekRows(start: string) {
  return weekDays(start).map((date) => ({ ...EMPTY_ROW, date }));
}

/** 주간 코딩 테스트 표 — 셀은 클릭하면 바로 편집된다. */
function ProblemTable({
  start,
  rows,
  caption,
  onChangeCell,
  onAddRow,
  onRemoveRow,
}: {
  start: string;
  rows: ProblemRow[];
  caption: string;
  onChangeCell: (index: number, field: ProblemField, value: string) => void;
  onAddRow: () => void;
  onRemoveRow: (index: number) => void;
}) {
  const days = useMemo(() => weekDays(start), [start]);

  return (
    <div className="thin-scroll overflow-x-auto">
      <table className="w-full min-w-[600px] table-fixed border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          <col className="w-[136px]" />
          <col className="w-[124px]" />
          <col />
          <col className="w-[30%]" />
          <col className="w-[28px]" />
        </colgroup>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column.field}
                scope="col"
                className="border border-code-border bg-code-raised px-2.5 py-[7px] text-[11.5px] font-medium text-code-dim"
              >
                {column.label}
              </th>
            ))}
            <th className="border-0 bg-transparent">
              <span className="sr-only">행 삭제</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${start}-${index}`} className="group">
              <td className={TD}>
                <select
                  aria-label={`${index + 1}번째 문제 날짜`}
                  value={row.date}
                  onChange={(event) =>
                    onChangeCell(index, "date", event.target.value)
                  }
                  className={`${CELL} appearance-none`}
                >
                  <option value="">—</option>
                  {days.map((day) => (
                    <option key={day} value={day}>
                      {formatDay(day)}
                    </option>
                  ))}
                  {row.date && !days.includes(row.date) && (
                    <option value={row.date}>{formatDay(row.date)}</option>
                  )}
                </select>
              </td>

              <td className={TD}>
                <input
                  aria-label={`${index + 1}번째 알고리즘 종류`}
                  value={row.algorithm}
                  onChange={(event) =>
                    onChangeCell(index, "algorithm", event.target.value)
                  }
                  className={CELL}
                />
              </td>

              <td className={TD}>
                <input
                  aria-label={`${index + 1}번째 문제 제목`}
                  value={row.title}
                  onChange={(event) =>
                    onChangeCell(index, "title", event.target.value)
                  }
                  className={CELL}
                />
              </td>

              <td className={`${TD} relative`}>
                <input
                  aria-label={`${index + 1}번째 문제 URL`}
                  value={row.url}
                  inputMode="url"
                  onChange={(event) =>
                    onChangeCell(index, "url", event.target.value)
                  }
                  className={`${CELL} truncate pr-7 text-accent-soft`}
                />
                {row.url.startsWith("http") && (
                  <a
                    href={row.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-1 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded text-code-faint opacity-0 transition-colors hover:bg-code-hover hover:text-code-fg group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">문제 열기</span>
                  </a>
                )}
              </td>

              <td className="border-0 p-0 align-middle">
                <button
                  type="button"
                  onClick={() => onRemoveRow(index)}
                  className="flex size-6 items-center justify-center rounded text-red-400 opacity-0 transition-colors hover:bg-red-500/10 hover:text-red-300 group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">{index + 1}번째 행 삭제</span>
                </button>
              </td>
            </tr>
          ))}

          <tr>
            <td colSpan={4} className="border border-code-border p-0">
              <button
                type="button"
                onClick={onAddRow}
                className="flex w-full items-center gap-1.5 px-2.5 py-[7px] text-[12.5px] text-code-faint transition-colors hover:bg-code-hover/60 hover:text-code-fg"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                새로 만들기
              </button>
            </td>
            <td className="border-0" />
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function ScheduleView({
  studyGroupId,
  value,
  onChange,
  studyGroupName,
  initialCurrentWeekStart,
}: {
  studyGroupId: number;
  value: string;
  onChange: (next: string) => void;
  studyGroupName: string;
  initialCurrentWeekStart: string;
}) {
  const [weeks, setWeeks] = useState<ScheduleWeek[]>(() =>
    parseSchedule(value),
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [pendingRemoval, setPendingRemoval] = useState<{
    start: string;
    index: number;
  } | null>(null);
  /** 부모에게 마지막으로 올려보낸 마크다운. 외부 변경만 다시 파싱한다. */
  const syncedRef = useRef(value);

  useEffect(() => {
    if (value === syncedRef.current) return;
    syncedRef.current = value;
    setWeeks(parseSchedule(value));
  }, [value]);

  const commit = useCallback(
    (next: ScheduleWeek[]) => {
      const ordered = sortWeeks(next).map((week) => ({
        ...week,
        rows: sortRows(week.rows),
      }));
      setWeeks(ordered);

      const markdown = serializeSchedule(ordered);
      syncedRef.current = markdown;
      onChange(markdown);
    },
    [onChange],
  );

  const currentStart = initialCurrentWeekStart;
  const currentWeek = weeks.find((week) => week.start === currentStart);
  const otherWeeks = weeks.filter((week) => week.start !== currentStart);

  const putRows = useCallback(
    (start: string, rows: ProblemRow[]) => {
      commit(
        weeks.some((week) => week.start === start)
          ? weeks.map((week) => (week.start === start ? { ...week, rows } : week))
          : [...weeks, { start, rows }],
      );
    },
    [commit, weeks],
  );

  const rowsOf = useCallback(
    (start: string) =>
      weeks.find((week) => week.start === start)?.rows ??
      (start === currentStart ? defaultWeekRows(start) : []),
    [currentStart, weeks],
  );

  const changeCell = useCallback(
    (start: string, index: number, field: ProblemField, next: string) => {
      putRows(
        start,
        rowsOf(start).map((row, i) =>
          i === index ? { ...row, [field]: next } : row,
        ),
      );
    },
    [putRows, rowsOf],
  );

  const addRow = useCallback(
    (start: string) => putRows(start, [...rowsOf(start), { ...EMPTY_ROW }]),
    [putRows, rowsOf],
  );

  const removeRow = useCallback(
    (start: string, index: number) =>
      putRows(
        start,
        rowsOf(start).filter((_, i) => i !== index),
      ),
    [putRows, rowsOf],
  );

  const addWeek = useCallback(() => {
    let start = shiftWeek(currentStart, 1);
    while (weeks.some((week) => week.start === start)) {
      start = shiftWeek(start, 1);
    }

    commit([...weeks, { start, rows: [] }]);
    setExpanded((prev) => ({ ...prev, [start]: true }));
  }, [commit, currentStart, weeks]);

  return (
    <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-code-bg">
      <div className="thin-scroll h-full overflow-auto">
        <div className="mx-auto w-full max-w-[880px] px-5 pb-40 pt-8 sm:px-12 sm:pb-44 sm:pt-12">
        <StudyContentHeader title="일정" />

        <section>
          <div className="mb-2 flex items-baseline gap-2">
            <h2 className="text-[17px] font-semibold text-code-fg">
              {formatWeekRange(currentStart)}
            </h2>
            <span className="text-[11.5px] text-code-faint">이번 주</span>
          </div>

          <ProblemTable
            start={currentStart}
            rows={currentWeek?.rows ?? defaultWeekRows(currentStart)}
            caption={`${formatWeekRange(currentStart)} 코딩 테스트`}
            onChangeCell={(index, field, next) =>
              changeCell(currentStart, index, field, next)
            }
            onAddRow={() => addRow(currentStart)}
            onRemoveRow={(index) =>
              setPendingRemoval({ start: currentStart, index })
            }
          />
        </section>

        <div className="mt-9 border-t border-code-border pt-4">
          <ul className="space-y-0.5">
            {otherWeeks.map((week) => {
              const isOpen = expanded[week.start] ?? false;

              return (
                <li key={week.start}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpanded((prev) => ({
                        ...prev,
                        [week.start]: !isOpen,
                      }))
                    }
                    className="group flex w-full items-center gap-1.5 rounded px-1.5 py-[5px] text-left transition-colors hover:bg-code-hover/50"
                  >
                    <ChevronRight
                      className={`size-3.5 shrink-0 text-code-faint transition-transform ${
                        isOpen ? "rotate-90" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-[14px] text-code-fg underline decoration-code-line decoration-1 underline-offset-[3px] transition-colors group-hover:decoration-code-faint">
                      {formatWeekRange(week.start)}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="mb-2 mt-1.5 pl-5">
                      <ProblemTable
                        start={week.start}
                        rows={week.rows}
                        caption={`${formatWeekRange(week.start)} 코딩 테스트`}
                        onChangeCell={(index, field, next) =>
                          changeCell(week.start, index, field, next)
                        }
                        onAddRow={() => addRow(week.start)}
                        onRemoveRow={(index) =>
                          setPendingRemoval({ start: week.start, index })
                        }
                      />
                    </div>
                  )}
                </li>
              );
            })}

            <li>
              <button
                type="button"
                onClick={addWeek}
                className="flex w-full items-center gap-1.5 rounded px-1.5 py-[5px] text-[13px] text-code-faint transition-colors hover:bg-code-hover/50 hover:text-code-fg"
              >
                <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                주간 추가
              </button>
            </li>
          </ul>
        </div>
        </div>
      </div>
      <ScheduleChatComposer
        studyGroupId={studyGroupId}
        studyGroupName={studyGroupName}
        currentWeek={{
          start: currentStart,
          end: weekEndOf(currentStart),
          rows: (currentWeek?.rows ?? defaultWeekRows(currentStart)).filter(
            (row) => row.date || row.algorithm || row.title || row.url,
          ),
        }}
      />
      <Modal
        open={pendingRemoval !== null}
        title="정말 삭제하시겠습니까?"
        onClose={() => setPendingRemoval(null)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingRemoval(null)}
              className="rounded-md px-3 py-2 text-sm text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => {
                if (pendingRemoval) {
                  removeRow(pendingRemoval.start, pendingRemoval.index);
                }
                setPendingRemoval(null);
              }}
              className="rounded-md bg-red-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-400"
            >
              삭제
            </button>
          </div>
        }
      >
        <p className="text-sm leading-6 text-code-dim">
          스터디 멤버의 코드, 메모가 제거됩니다.
        </p>
      </Modal>
    </div>
  );
}
