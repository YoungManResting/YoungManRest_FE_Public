import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 길 만들기: 벽을 피해 목표까지 최소 이동으로 도달한다.
 * 클릭하면서 생각하기보다 먼저 경로를 계획하는 것이 핵심이다.
 */
export const GRID_SIZE = 5;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;
export const ROUND_DURATION_MS = 120_000;
export const WALL_COUNT = 6;
const MIN_SHORTEST = 4;

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const DELTA: Record<Direction, readonly [number, number]> = {
  UP: [-1, 0],
  DOWN: [1, 0],
  LEFT: [0, -1],
  RIGHT: [0, 1],
};

export type PathPuzzle = {
  id: string;
  start: number;
  goal: number;
  walls: readonly number[];
  /** 최소 이동 횟수 */
  shortest: number;
};

export type PathTrial = {
  puzzleId: string;
  shortest: number;
  moves: number;
  isCorrect: boolean;
  reactionTimeMs: number;
};

function toRowColumn(index: number) {
  return [Math.floor(index / GRID_SIZE), index % GRID_SIZE] as const;
}

export function nextIndex(index: number, direction: Direction, walls: readonly number[]) {
  const [row, column] = toRowColumn(index);
  const [deltaRow, deltaColumn] = DELTA[direction];
  const nextRow = row + deltaRow;
  const nextColumn = column + deltaColumn;

  if (nextRow < 0 || nextRow >= GRID_SIZE || nextColumn < 0 || nextColumn >= GRID_SIZE) return null;

  const target = nextRow * GRID_SIZE + nextColumn;
  return walls.includes(target) ? null : target;
}

function shortestDistance(start: number, goal: number, walls: readonly number[]) {
  const distances = new Map<number, number>([[start, 0]]);
  const queue = [start];

  while (queue.length > 0) {
    const current = queue.shift() as number;
    const distance = distances.get(current) ?? 0;
    if (current === goal) return distance;

    for (const direction of Object.keys(DELTA) as Direction[]) {
      const next = nextIndex(current, direction, walls);
      if (next === null || distances.has(next)) continue;

      distances.set(next, distance + 1);
      queue.push(next);
    }
  }

  return null;
}

function randomIndex() {
  return Math.floor(Math.random() * CELL_COUNT);
}

function manhattan(a: number, b: number) {
  const [rowA, columnA] = toRowColumn(a);
  const [rowB, columnB] = toRowColumn(b);
  return Math.abs(rowA - rowB) + Math.abs(columnA - columnB);
}

/** 풀 수 있고 충분히 우회해야 하는 배치가 나올 때까지 다시 뽑는다. */
export function createPathPuzzle(): PathPuzzle {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const start = randomIndex();
    const goal = randomIndex();
    if (manhattan(start, goal) < MIN_SHORTEST) continue;

    const walls: number[] = [];
    while (walls.length < WALL_COUNT) {
      const candidate = randomIndex();
      if (candidate === start || candidate === goal || walls.includes(candidate)) continue;
      walls.push(candidate);
    }

    const shortest = shortestDistance(start, goal, walls);
    if (shortest !== null && shortest >= MIN_SHORTEST) {
      return { id: crypto.randomUUID(), start, goal, walls, shortest };
    }
  }

  // 이론상 도달하지 않지만, 벽 없이 확실히 풀리는 배치로 대체한다.
  return {
    id: crypto.randomUUID(),
    start: 0,
    goal: CELL_COUNT - 1,
    walls: [],
    shortest: (GRID_SIZE - 1) * 2,
  };
}

export type PathPhase = "INTRO" | "READY" | "PLAYING" | "FEEDBACK" | "RESULT";

export type PathState = {
  phase: PathPhase;
  mode: GameMode;
  puzzle: PathPuzzle | null;
  position: number;
  moves: number;
  questionStartedAt: number | null;
  lastTrial: PathTrial | null;
  trials: PathTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type PathAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; puzzle: PathPuzzle; now: number }
  | { type: "MOVE"; direction: Direction; now: number }
  | { type: "NEXT_QUESTION"; puzzle: PathPuzzle; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialPathState(): PathState {
  return {
    phase: "INTRO",
    mode: "practice",
    puzzle: null,
    position: 0,
    moves: 0,
    questionStartedAt: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: PathState, now: number): PathState {
  return {
    ...state,
    phase: "RESULT",
    puzzle: null,
    lastTrial: null,
    questionStartedAt: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function pathReducer(state: PathState, action: PathAction): PathState {
  switch (action.type) {
    case "SELECT_MODE":
      return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;

    case "START":
      return state.phase === "INTRO"
        ? { ...state, phase: "READY", trials: [], startedAt: null, finishedAt: null }
        : state;

    case "START_ROUND":
      if (state.phase !== "READY") return state;
      return {
        ...state,
        phase: "PLAYING",
        puzzle: action.puzzle,
        position: action.puzzle.start,
        moves: 0,
        questionStartedAt: action.now,
        lastTrial: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "MOVE": {
      if (state.phase !== "PLAYING" || !state.puzzle || state.questionStartedAt === null) {
        return state;
      }
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      // 벽이나 격자 밖으로 가는 입력은 이동으로 세지 않는다.
      const target = nextIndex(state.position, action.direction, state.puzzle.walls);
      if (target === null) return state;

      const moves = state.moves + 1;
      if (target !== state.puzzle.goal) return { ...state, position: target, moves };

      const trial: PathTrial = {
        puzzleId: state.puzzle.id,
        shortest: state.puzzle.shortest,
        moves,
        isCorrect: moves === state.puzzle.shortest,
        reactionTimeMs: Math.round(action.now - state.questionStartedAt),
      };

      return {
        ...state,
        phase: "FEEDBACK",
        position: target,
        moves,
        lastTrial: trial,
        trials: [...state.trials, trial],
      };
    }

    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK") return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }
      return {
        ...state,
        phase: "PLAYING",
        puzzle: action.puzzle,
        position: action.puzzle.start,
        moves: 0,
        questionStartedAt: action.now,
        lastTrial: null,
      };

    case "FINISH":
      if (state.phase !== "PLAYING" && state.phase !== "FEEDBACK") return state;
      return finish(state, action.now);

    case "RESET":
      return { ...createInitialPathState(), mode: state.mode };
  }
}

export type PathResultDetail = {
  byLength: Record<"short" | "long", AccuracyStat>;
  /** 최소 경로보다 더 움직인 평균 칸 수 */
  averageExtraMoves: number | null;
};

export type PathGameResult = GameResult<PathResultDetail> & { gameSlug: "path" };

export function createPathResult({
  mode,
  trials,
  durationMs,
}: {
  mode: GameMode;
  trials: PathTrial[];
  durationMs: number;
}): PathGameResult {
  const extraMoves = trials.map(({ moves, shortest }) => moves - shortest);

  return {
    gameSlug: "path",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byLength: {
        short: summarizeAccuracy(trials.filter(({ shortest }) => shortest <= 5)),
        long: summarizeAccuracy(trials.filter(({ shortest }) => shortest > 5)),
      },
      averageExtraMoves:
        extraMoves.length === 0
          ? null
          : Math.round((extraMoves.reduce((sum, extra) => sum + extra, 0) / extraMoves.length) * 10) /
            10,
    },
  };
}
