/**
 * 일정.md 를 "주간 단위 코딩 테스트 표"로 다루기 위한 파서 · 직렬화 유틸.
 *
 * 파일의 원본은 여전히 마크다운 문자열이다. 덕분에 더티 표시 · Cmd+S 저장 ·
 * Git 동기화가 다른 파일과 똑같이 동작한다. UI 는 이 유틸을 통해 마크다운을
 * 읽고 다시 마크다운으로 되돌려 쓴다.
 *
 * 형식 (주 시작은 항상 월요일):
 *
 *   # 일정
 *
 *   ## 2026-07-27 ~ 2026-08-02
 *
 *   | 날짜 | 알고리즘 종류 | 문제 제목 | 문제 URL |
 *   | --- | --- | --- | --- |
 *   | 2026-07-27 | 이분 탐색 | 수 찾기 | https://www.acmicpc.net/problem/1920 |
 */

import { getBusinessTodayKey } from "@/lib/business-time";

/** 코딩 테스트 표의 한 행. */
export type ProblemRow = {
  /** "YYYY-MM-DD" 또는 빈 문자열. */
  date: string;
  algorithm: string;
  title: string;
  url: string;
};

export type ProblemField = keyof ProblemRow;

export type ScheduleWeek = {
  /** 주의 시작(월요일) — "YYYY-MM-DD". */
  start: string;
  rows: ProblemRow[];
};

export const COLUMNS: { field: ProblemField; label: string }[] = [
  { field: "date", label: "날짜" },
  { field: "algorithm", label: "알고리즘 종류" },
  { field: "title", label: "문제 제목" },
  { field: "url", label: "문제 URL" },
];

const DAY_MS = 86_400_000;
const WEEKDAY_LABEL = ["일", "월", "화", "수", "목", "금", "토"] as const;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (value: number) => String(value).padStart(2, "0");

function toTimestamp(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function toIso(timestamp: number) {
  const date = new Date(timestamp);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;
}

export function isIsoDate(value: string) {
  return ISO_DATE.test(value) && !Number.isNaN(toTimestamp(value));
}

/** 주어진 날짜가 속한 주의 월요일. */
export function weekStartOf(iso: string) {
  if (!isIsoDate(iso)) return iso;

  const timestamp = toTimestamp(iso);
  const offset = (new Date(timestamp).getUTCDay() + 6) % 7;
  return toIso(timestamp - offset * DAY_MS);
}

export function shiftWeek(start: string, weeks: number) {
  return toIso(toTimestamp(start) + weeks * 7 * DAY_MS);
}

export function weekEndOf(start: string) {
  return toIso(toTimestamp(start) + 6 * DAY_MS);
}

/** 해당 주의 월~일 7일. */
export function weekDays(start: string) {
  return Array.from({ length: 7 }, (_, index) =>
    toIso(toTimestamp(start) + index * DAY_MS),
  );
}

/** 오늘이 속한 주의 월요일. */
export function currentWeekStart(now = new Date()) {
  return weekStartOf(getBusinessTodayKey(now));
}

/** "7월 27일 (월)" */
export function formatDay(iso: string) {
  if (!isIsoDate(iso)) return iso;

  const timestamp = toTimestamp(iso);
  const date = new Date(timestamp);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 (${
    WEEKDAY_LABEL[date.getUTCDay()]
  })`;
}

/** "7월 27일 – 8월 2일" */
export function formatWeekRange(start: string) {
  if (!isIsoDate(start)) return start;

  const from = new Date(toTimestamp(start));
  const to = new Date(toTimestamp(weekEndOf(start)));
  return `${from.getUTCMonth() + 1}월 ${from.getUTCDate()}일 – ${
    to.getUTCMonth() + 1
  }월 ${to.getUTCDate()}일`;
}

/** 표 한 줄을 셀로 나눈다. `\|` 는 셀 안의 파이프 문자로 되돌린다. */
function splitTableRow(line: string) {
  let body = line.startsWith("|") ? line.slice(1) : line;
  if (body.endsWith("|") && !body.endsWith("\\|")) body = body.slice(0, -1);

  const cells: string[] = [];
  let buffer = "";

  for (let index = 0; index < body.length; index += 1) {
    if (body[index] === "\\" && body[index + 1] === "|") {
      buffer += "|";
      index += 1;
      continue;
    }

    if (body[index] === "|") {
      cells.push(buffer.trim());
      buffer = "";
      continue;
    }

    buffer += body[index];
  }

  cells.push(buffer.trim());
  return cells;
}

const isDividerRow = (cells: string[]) =>
  cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));

/** 마크다운 → 주간 목록 (과거 주가 앞). */
export function parseSchedule(source: string): ScheduleWeek[] {
  const weeks: ScheduleWeek[] = [];
  let current: ScheduleWeek | undefined;

  for (const rawLine of source.split("\n")) {
    const line = rawLine.trim();
    const heading = /^##\s+(\d{4}-\d{2}-\d{2})/.exec(line);

    if (heading) {
      const start = weekStartOf(heading[1]);
      current = weeks.find((week) => week.start === start);

      if (!current) {
        current = { start, rows: [] };
        weeks.push(current);
      }
      continue;
    }

    if (!current || !line.startsWith("|")) continue;

    const cells = splitTableRow(line);
    if (cells[0] === COLUMNS[0].label || isDividerRow(cells)) continue;

    const [date = "", algorithm = "", title = "", url = ""] = cells;
    current.rows.push({ date, algorithm, title, url });
  }

  return sortWeeks(weeks).map((week) => ({
    ...week,
    rows: sortRows(week.rows),
  }));
}

/** 과거 주가 앞으로. */
export function sortWeeks(weeks: ScheduleWeek[]) {
  return [...weeks].sort((a, b) => a.start.localeCompare(b.start));
}

/** 날짜가 있는 문제를 오름차순으로, 날짜 미정 행은 마지막으로 둔다. */
export function sortRows(rows: ProblemRow[]) {
  return [...rows].sort((left, right) => {
    if (!left.date) return right.date ? 1 : 0;
    if (!right.date) return -1;
    return left.date.localeCompare(right.date);
  });
}

const escapeCell = (value: string) => value.replace(/\|/g, "\\|").trim();

/** 주간 목록 → 마크다운. */
export function serializeSchedule(weeks: ScheduleWeek[]) {
  const blocks = sortWeeks(weeks).map((week) => {
    const lines = [
      `## ${week.start} ~ ${weekEndOf(week.start)}`,
      "",
      `| ${COLUMNS.map((column) => column.label).join(" | ")} |`,
      `| ${COLUMNS.map(() => "---").join(" | ")} |`,
      ...sortRows(week.rows).map(
        (row) =>
          `| ${[row.date, row.algorithm, row.title, row.url]
            .map(escapeCell)
            .join(" | ")} |`,
      ),
    ];

    return lines.join("\n");
  });

  return `# 일정\n\n${blocks.join("\n\n")}\n`;
}

export const EMPTY_ROW: ProblemRow = {
  date: "",
  algorithm: "",
  title: "",
  url: "",
};
