import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 고양이 술래잡기: 고양이 위치를 기억한 뒤 화살표대로 머릿속에서 옮겨
 * 마지막 위치를 짚는다.
 */
export const GRID_SIZE = 4;
export const ROUND_DURATION_MS = 90_000;
export const START_REVEAL_MS = 1_000;
export const MOVE_STEP_MS = 850;

export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

export const MOVE_COUNTS: readonly number[] = [2, 3, 4];

const DELTA: Record<Direction, readonly [number, number]> = {
  UP: [-1, 0],
  DOWN: [1, 0],
  LEFT: [0, -1],
  RIGHT: [0, 1],
};

const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export type CatQuestion = {
  id: string;
  startIndex: number;
  moves: readonly Direction[];
  finalIndex: number;
};

export type CatTrial = {
  questionId: string;
  moveCount: number;
  selectedIndex: number;
  finalIndex: number;
  isCorrect: boolean;
  reactionTimeMs: number;
};

function toIndex(row: number, column: number) {
  return row * GRID_SIZE + column;
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function createCatQuestion(): CatQuestion {
  const moveCount = pick(MOVE_COUNTS);
  let row = Math.floor(Math.random() * GRID_SIZE);
  let column = Math.floor(Math.random() * GRID_SIZE);
  const startIndex = toIndex(row, column);
  const moves: Direction[] = [];

  while (moves.length < moveCount) {
    const previous = moves.at(-1);
    // 격자를 벗어나지 않고 방금 온 길을 되돌아가지 않는 방향만 고른다.
    const candidates = (Object.keys(DELTA) as Direction[]).filter((direction) => {
      if (previous && direction === OPPOSITE[previous]) return false;
      const [dr, dc] = DELTA[direction];
      const nextRow = row + dr;
      const nextColumn = column + dc;
      return nextRow >= 0 && nextRow < GRID_SIZE && nextColumn >= 0 && nextColumn < GRID_SIZE;
    });

    const direction = pick(candidates);
    const [dr, dc] = DELTA[direction];
    row += dr;
    column += dc;
    moves.push(direction);
  }

  return { id: crypto.randomUUID(), startIndex, moves, finalIndex: toIndex(row, column) };
}

export type CatPhase =
  | "INTRO"
  | "READY"
  | "SHOW_START"
  | "SHOW_MOVES"
  | "ANSWERING"
  | "FEEDBACK"
  | "RESULT";

export type CatState = {
  phase: CatPhase;
  mode: GameMode;
  question: CatQuestion | null;
  /** 현재 보여주는 화살표 순서 */
  moveStep: number;
  answerStartedAt: number | null;
  lastTrial: CatTrial | null;
  trials: CatTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type CatAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; question: CatQuestion; now: number }
  | { type: "SHOW_MOVES" }
  | { type: "ADVANCE_MOVE"; now: number }
  | { type: "ANSWER"; index: number; now: number }
  | { type: "NEXT_QUESTION"; question: CatQuestion }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialCatState(): CatState {
  return {
    phase: "INTRO",
    mode: "practice",
    question: null,
    moveStep: 0,
    answerStartedAt: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: CatState, now: number): CatState {
  return {
    ...state,
    phase: "RESULT",
    question: null,
    lastTrial: null,
    answerStartedAt: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

const IN_ROUND_PHASES: readonly CatPhase[] = [
  "SHOW_START",
  "SHOW_MOVES",
  "ANSWERING",
  "FEEDBACK",
];

export function catChaseReducer(state: CatState, action: CatAction): CatState {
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
        phase: "SHOW_START",
        question: action.question,
        moveStep: 0,
        answerStartedAt: null,
        lastTrial: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "SHOW_MOVES":
      return state.phase === "SHOW_START" ? { ...state, phase: "SHOW_MOVES", moveStep: 0 } : state;

    case "ADVANCE_MOVE": {
      if (state.phase !== "SHOW_MOVES" || !state.question) return state;
      const nextStep = state.moveStep + 1;

      if (nextStep < state.question.moves.length) return { ...state, moveStep: nextStep };
      return { ...state, phase: "ANSWERING", answerStartedAt: action.now };
    }

    case "ANSWER": {
      if (state.phase !== "ANSWERING" || !state.question || state.answerStartedAt === null) {
        return state;
      }
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      const trial: CatTrial = {
        questionId: state.question.id,
        moveCount: state.question.moves.length,
        selectedIndex: action.index,
        finalIndex: state.question.finalIndex,
        isCorrect: action.index === state.question.finalIndex,
        reactionTimeMs: Math.round(action.now - state.answerStartedAt),
      };

      return { ...state, phase: "FEEDBACK", lastTrial: trial, trials: [...state.trials, trial] };
    }

    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK") return state;
      return {
        ...state,
        phase: "SHOW_START",
        question: action.question,
        moveStep: 0,
        answerStartedAt: null,
        lastTrial: null,
      };

    case "FINISH":
      if (!IN_ROUND_PHASES.includes(state.phase)) return state;
      return finish(state, action.now);

    case "RESET":
      return { ...createInitialCatState(), mode: state.mode };
  }
}

export type CatResultDetail = {
  byMoveCount: Array<AccuracyStat & { moveCount: number }>;
};

export type CatGameResult = GameResult<CatResultDetail> & { gameSlug: "cat-chase" };

export function createCatResult({
  mode,
  trials,
  durationMs,
}: {
  mode: GameMode;
  trials: CatTrial[];
  durationMs: number;
}): CatGameResult {
  return {
    gameSlug: "cat-chase",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byMoveCount: MOVE_COUNTS.map((moveCount) => ({
        moveCount,
        ...summarizeAccuracy(trials.filter((trial) => trial.moveCount === moveCount)),
      })),
    },
  };
}
