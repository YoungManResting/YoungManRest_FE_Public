import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 숫자 누르기: 흩어진 숫자를 규칙에 맞는 순서로 누른다.
 * 빠르게 누르는 것보다 규칙을 끝까지 유지하는 것이 핵심이다.
 */
export const GRID_SIZE = 4;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;
export const ROUND_DURATION_MS = 60_000;
/** 보드를 다 누른 뒤 다음 보드가 나오기까지의 간격 */
export const BOARD_SWITCH_MS = 500;
/** 누른 칸을 잠깐 강조하는 시간 */
export const PRESS_FLASH_MS = 260;

export type PressRule = "SKIP_THREE" | "EVEN_ONLY" | "ODD_DESCENDING";

export const PRESS_RULES: readonly PressRule[] = ["SKIP_THREE", "EVEN_ONLY", "ODD_DESCENDING"];

export type NumberBoard = {
  id: string;
  rule: PressRule;
  /** 격자 칸에 배치된 숫자 */
  cells: readonly number[];
  /** 규칙에 맞는 정답 순서 */
  sequence: readonly number[];
};

export type PressTrial = {
  boardId: string;
  rule: PressRule;
  pressedNumber: number;
  expectedNumber: number;
  isCorrect: boolean;
  reactionTimeMs: number;
};

function shuffle<T>(items: readonly T[]): T[] {
  const copied = [...items];

  for (let index = copied.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copied[index], copied[swapIndex]] = [copied[swapIndex], copied[index]];
  }

  return copied;
}

const NUMBERS = Array.from({ length: CELL_COUNT }, (_, index) => index + 1);

function createSequence(rule: PressRule): number[] {
  if (rule === "SKIP_THREE") return NUMBERS.filter((value) => value % 3 !== 0);
  if (rule === "EVEN_ONLY") return NUMBERS.filter((value) => value % 2 === 0);
  return NUMBERS.filter((value) => value % 2 === 1).reverse();
}

export function createNumberBoard(previousRule: PressRule | null): NumberBoard {
  const candidates = previousRule
    ? PRESS_RULES.filter((rule) => rule !== previousRule)
    : PRESS_RULES;
  const rule = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    id: crypto.randomUUID(),
    rule,
    cells: shuffle(NUMBERS),
    sequence: createSequence(rule),
  };
}

export type NumberPressPhase = "INTRO" | "READY" | "PLAYING" | "RESULT";

export type NumberPressState = {
  phase: NumberPressPhase;
  mode: GameMode;
  board: NumberBoard | null;
  /** 현재 보드에서 규칙에 맞게 누른 개수 */
  pressedCount: number;
  /** 반응 시간 기준 시각(보드 시작 또는 직전 입력) */
  lastInputAt: number | null;
  lastPress: { index: number; isCorrect: boolean } | null;
  completedBoards: number;
  trials: PressTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type NumberPressAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; board: NumberBoard; now: number }
  | { type: "PRESS"; index: number; now: number }
  | { type: "CLEAR_FLASH" }
  | { type: "NEXT_BOARD"; board: NumberBoard; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialNumberPressState(): NumberPressState {
  return {
    phase: "INTRO",
    mode: "practice",
    board: null,
    pressedCount: 0,
    lastInputAt: null,
    lastPress: null,
    completedBoards: 0,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: NumberPressState, now: number): NumberPressState {
  return {
    ...state,
    phase: "RESULT",
    board: null,
    lastPress: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function numberPressReducer(
  state: NumberPressState,
  action: NumberPressAction,
): NumberPressState {
  switch (action.type) {
    case "SELECT_MODE":
      return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;

    case "START":
      return state.phase === "INTRO"
        ? {
            ...state,
            phase: "READY",
            trials: [],
            completedBoards: 0,
            startedAt: null,
            finishedAt: null,
          }
        : state;

    case "START_ROUND":
      if (state.phase !== "READY") return state;
      return {
        ...state,
        phase: "PLAYING",
        board: action.board,
        pressedCount: 0,
        lastInputAt: action.now,
        lastPress: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "PRESS": {
      if (state.phase !== "PLAYING" || !state.board || state.lastInputAt === null) return state;
      // 보드를 다 누른 뒤 다음 보드로 넘어가는 사이의 입력은 무시한다.
      if (state.pressedCount >= state.board.sequence.length) return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      const pressedNumber = state.board.cells[action.index];
      const expectedNumber = state.board.sequence[state.pressedCount];
      const isCorrect = pressedNumber === expectedNumber;
      const trial: PressTrial = {
        boardId: state.board.id,
        rule: state.board.rule,
        pressedNumber,
        expectedNumber,
        isCorrect,
        reactionTimeMs: Math.round(action.now - state.lastInputAt),
      };

      return {
        ...state,
        pressedCount: isCorrect ? state.pressedCount + 1 : state.pressedCount,
        lastInputAt: action.now,
        lastPress: { index: action.index, isCorrect },
        trials: [...state.trials, trial],
      };
    }

    case "CLEAR_FLASH":
      return state.lastPress ? { ...state, lastPress: null } : state;

    case "NEXT_BOARD":
      if (state.phase !== "PLAYING") return state;
      return {
        ...state,
        board: action.board,
        pressedCount: 0,
        lastInputAt: action.now,
        lastPress: null,
        completedBoards: state.completedBoards + 1,
      };

    case "FINISH":
      if (state.phase !== "PLAYING") return state;
      return finish(state, action.now);

    case "RESET":
      return { ...createInitialNumberPressState(), mode: state.mode };
  }
}

export type NumberPressResultDetail = {
  byRule: Array<AccuracyStat & { rule: PressRule }>;
  completedBoards: number;
};

export type NumberPressGameResult = GameResult<NumberPressResultDetail> & {
  gameSlug: "number-press";
};

export function createNumberPressResult({
  mode,
  trials,
  completedBoards,
  durationMs,
}: {
  mode: GameMode;
  trials: PressTrial[];
  completedBoards: number;
  durationMs: number;
}): NumberPressGameResult {
  return {
    gameSlug: "number-press",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byRule: PRESS_RULES.map((rule) => ({
        rule,
        ...summarizeAccuracy(trials.filter((trial) => trial.rule === rule)),
      })),
      completedBoards,
    },
  };
}
