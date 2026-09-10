import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const GRID_SIZE = 5;
export const CELL_COUNT = 25;
export const CLICK_LIMIT = 20;
// 공식 검사 수치가 아닌 연습용 구성.
export const QUESTION_DURATION_MS = 45_000;
export const QUESTION_COUNT = 10;
export type Fence = "slash" | "backslash";
export type Side = "top" | "right" | "bottom" | "left";
export type Port = { side: Side; offset: number };
export type RoutePair = { vehicle: Port; passenger: Port };
export type PathPuzzle = {
  id: string; pairs: RoutePair[]; fenceCount: number; solution: Record<number, Fence>;
};
const SIDES: Side[] = ["top", "right", "bottom", "left"];
const DELTAS = [[-1, 0], [0, 1], [1, 0], [0, -1]] as const;
const REFLECTION = { slash: [1, 0, 3, 2], backslash: [3, 2, 1, 0] } as const;

export function portPoint(port: Port): readonly [number, number] {
  switch (port.side) {
    case "top": return [port.offset + 0.5, -0.5];
    case "bottom": return [port.offset + 0.5, GRID_SIZE + 0.5];
    case "left": return [-0.5, port.offset + 0.5];
    case "right": return [GRID_SIZE + 0.5, port.offset + 0.5];
  }
}

/** 위치·진행 방향을 함께 추적하여 순환 경로도 유한 시간 안에 종료한다. */
export function traceRoute(port: Port, fences: Readonly<Record<number, Fence>>) {
  const [x, y] = portPoint(port);
  let row = Math.floor(y);
  let column = Math.floor(x);
  let direction = (SIDES.indexOf(port.side) + 2) % 4;
  const points: (readonly [number, number])[] = [[x, y]];
  const visited = new Set<string>();
  while (true) {
    row += DELTAS[direction][0];
    column += DELTAS[direction][1];
    points.push([column + 0.5, row + 0.5]);
    if (row < 0 || row >= GRID_SIZE || column < 0 || column >= GRID_SIZE) {
      const exit: Port = row < 0 ? { side: "top", offset: column }
        : row >= GRID_SIZE ? { side: "bottom", offset: column }
          : column < 0 ? { side: "left", offset: row } : { side: "right", offset: row };
      return { exit, points };
    }
    const key = [row, column, direction].join(",");
    if (visited.has(key)) return { exit: null, points };
    visited.add(key);
    const fence = fences[row * GRID_SIZE + column];
    if (fence) direction = REFLECTION[fence][direction];
  }
}

export function routesMatch(puzzle: PathPuzzle, fences: Readonly<Record<number, Fence>>) {
  return puzzle.pairs.every(({ vehicle, passenger }) => {
    const { exit } = traceRoute(vehicle, fences);
    return exit?.side === passenger.side && exit.offset === passenger.offset;
  });
}

// 최소 울타리 수를 검증한 교차형·평행형·공유형 배치를 회전하여 출제한다.
const TEMPLATES: Omit<PathPuzzle, "id" | "fenceCount">[] = [
  { solution: { 20: "slash" }, pairs: [
    { vehicle: { side: "left", offset: 4 }, passenger: { side: "top", offset: 0 } },
    { vehicle: { side: "bottom", offset: 0 }, passenger: { side: "right", offset: 4 } },
  ] },
  { solution: { 6: "backslash", 16: "slash" }, pairs: [
    { vehicle: { side: "left", offset: 1 }, passenger: { side: "left", offset: 3 } },
    { vehicle: { side: "top", offset: 4 }, passenger: { side: "bottom", offset: 4 } },
  ] },
  { solution: { 6: "backslash", 16: "slash" }, pairs: [
    { vehicle: { side: "left", offset: 1 }, passenger: { side: "left", offset: 3 } },
    { vehicle: { side: "top", offset: 1 }, passenger: { side: "right", offset: 1 } },
    { vehicle: { side: "bottom", offset: 1 }, passenger: { side: "right", offset: 3 } },
  ] },
  { solution: { 0: "slash", 12: "slash", 24: "slash" }, pairs: [0, 2, 4].map((offset) => ({
    vehicle: { side: "left", offset }, passenger: { side: "top", offset },
  })) },
  { solution: { 0: "backslash", 5: "slash", 19: "slash", 24: "backslash" }, pairs: [
    { vehicle: { side: "left", offset: 0 }, passenger: { side: "left", offset: 1 } },
    { vehicle: { side: "right", offset: 3 }, passenger: { side: "right", offset: 4 } },
  ] },
];

function rotatePort(port: Port): Port {
  return {
    side: SIDES[(SIDES.indexOf(port.side) + 1) % 4],
    offset: port.side === "right" || port.side === "left" ? GRID_SIZE - 1 - port.offset : port.offset,
  };
}

export function createPathPuzzle(questionIndex = 0): PathPuzzle {
  const template = TEMPLATES[questionIndex % TEMPLATES.length];
  // Move occupied rows/columns in order: route intersections and shared fences are preserved.
  function coordinateMap(axis: "x" | "y") {
    const used = new Set(Object.keys(template.solution).map((cell) => axis === "x" ? Number(cell) % GRID_SIZE : Math.floor(Number(cell) / GRID_SIZE)));
    for (const pair of template.pairs) for (const port of [pair.vehicle, pair.passenger]) {
      if ((axis === "x") === (port.side === "top" || port.side === "bottom")) used.add(port.offset);
    }
    const available = Array.from({ length: GRID_SIZE }, (_, i) => i);
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }
    const chosen = available.slice(0, used.size).sort((a, b) => a - b);
    return new Map([...used].sort((a, b) => a - b).map((value, i) => [value, chosen[i]]));
  }
  const columns = coordinateMap("x");
  const rows = coordinateMap("y");
  const remapPort = (port: Port): Port => ({ ...port, offset: (port.side === "top" || port.side === "bottom" ? columns : rows).get(port.offset)! });
  let pairs = template.pairs.map(({ vehicle, passenger }) => ({ vehicle: remapPort(vehicle), passenger: remapPort(passenger) }));
  let solution: Record<number, Fence> = Object.fromEntries(Object.entries(template.solution).map(([cell, fence]) => [rows.get(Math.floor(Number(cell) / GRID_SIZE))! * GRID_SIZE + columns.get(Number(cell) % GRID_SIZE)!, fence]));
  const turns = Math.floor(Math.random() * 4);
  for (let turn = 0; turn < turns; turn += 1) {
    pairs = pairs.map(({ vehicle, passenger }) => ({
      vehicle: rotatePort(vehicle), passenger: rotatePort(passenger),
    }));
    solution = Object.fromEntries(Object.entries(solution).map(([cell, fence]) => [
      (Number(cell) % GRID_SIZE) * GRID_SIZE + GRID_SIZE - 1 - Math.floor(Number(cell) / GRID_SIZE),
      fence === "slash" ? "backslash" : "slash",
    ]));
  }
  return { id: crypto.randomUUID(), pairs, solution, fenceCount: Object.keys(solution).length };
}

export type PathTrial = {
  puzzleId: string; fenceCount: number; placedCount: number; clicks: number;
  isCorrect: boolean; timedOut: boolean; reactionTimeMs: number;
};
export type PathState = {
  phase: "INTRO" | "READY" | "PLAYING" | "FEEDBACK" | "RESULT";
  mode: GameMode; puzzle: PathPuzzle | null; fences: Record<number, Fence>;
  clicks: number; trials: PathTrial[]; questionStartedAt: number | null;
  roundEndsAt: number | null; startedAt: number | null; finishedAt: number | null;
};
export type PathAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND" | "NEXT_QUESTION"; puzzle: PathPuzzle; now: number }
  | { type: "SET_FENCE"; cell: number; fence: Fence; now: number }
  | { type: "SUBMIT" | "EXPIRE"; now: number }
  | { type: "RESET" };

export function createInitialPathState(): PathState {
  return {
    phase: "INTRO", mode: "practice", puzzle: null, fences: {}, clicks: 0,
    trials: [], questionStartedAt: null, roundEndsAt: null, startedAt: null, finishedAt: null,
  };
}

function submit(state: PathState, now: number): PathState {
  if (!state.puzzle || state.questionStartedAt === null) return state;
  const timedOut = state.roundEndsAt !== null && now >= state.roundEndsAt;
  const placedCount = Object.keys(state.fences).length;
  const trial: PathTrial = {
    puzzleId: state.puzzle.id, fenceCount: state.puzzle.fenceCount, placedCount,
    clicks: state.clicks, timedOut,
    isCorrect: !timedOut && placedCount === state.puzzle.fenceCount && routesMatch(state.puzzle, state.fences),
    reactionTimeMs: Math.min(QUESTION_DURATION_MS, Math.max(0, Math.round(now - state.questionStartedAt))),
  };
  return { ...state, phase: "FEEDBACK", roundEndsAt: null, trials: [...state.trials, trial] };
}

export function pathReducer(state: PathState, action: PathAction): PathState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "START_ROUND":
    case "NEXT_QUESTION": {
      if (state.phase !== (action.type === "START_ROUND" ? "READY" : "FEEDBACK")) return state;
      if (state.trials.length >= QUESTION_COUNT) {
        return { ...state, phase: "RESULT", puzzle: null, roundEndsAt: null, finishedAt: action.now };
      }
      return {
        ...state, phase: "PLAYING", puzzle: action.puzzle, fences: {}, clicks: 0,
        questionStartedAt: action.now, roundEndsAt: action.now + QUESTION_DURATION_MS,
        startedAt: state.startedAt ?? action.now,
      };
    }
    case "SET_FENCE": {
      if (state.phase !== "PLAYING") return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) return submit(state, action.now);
      if (state.clicks >= CLICK_LIMIT || !Number.isInteger(action.cell) || action.cell < 0 || action.cell >= CELL_COUNT) return state;
      const fences = { ...state.fences };
      if (fences[action.cell] === action.fence) delete fences[action.cell];
      else fences[action.cell] = action.fence;
      return { ...state, fences, clicks: state.clicks + 1 };
    }
    case "SUBMIT": return state.phase === "PLAYING" ? submit(state, action.now) : state;
    case "EXPIRE":
      return state.phase === "PLAYING" && state.roundEndsAt !== null && action.now >= state.roundEndsAt
        ? submit(state, action.now) : state;
    case "RESET": return { ...createInitialPathState(), mode: state.mode };
  }
}

export function createPathResult({ mode, trials, durationMs }: {
  mode: GameMode; trials: PathTrial[]; durationMs: number;
}) {
  return {
    gameSlug: "path", mode, durationMs, ...summarizeTrials(trials),
    detail: {
      version: 2,
      byFenceCount: {
        simple: summarizeAccuracy(trials.filter(({ fenceCount }) => fenceCount <= 2)),
        complex: summarizeAccuracy(trials.filter(({ fenceCount }) => fenceCount > 2)),
      },
      averageClicks: trials.length ? Math.round(trials.reduce((sum, trial) => sum + trial.clicks, 0) / trials.length * 10) / 10 : null,
      timeoutCount: trials.filter(({ timedOut }) => timedOut).length,
    },
  } satisfies GameResult;
}
