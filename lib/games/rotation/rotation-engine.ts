import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 도형 회전하기: 왼쪽 도형을 돌린 것인지, 뒤집은 것인지 판단한다.
 * 회전과 반전을 구분해야 하므로 기준 도형은 모두 좌우 비대칭이다.
 */
export const GRID_SIZE = 4;
export const ROUND_DURATION_MS = 60_000;

export type Cell = readonly [row: number, column: number];
export type Shape = readonly Cell[];
export type RotationAngle = 0 | 90 | 180 | 270;
export type RotationAnswer = "ROTATED" | "MIRRORED";

/** 좌우 비대칭 펜토미노(L, F, Y, N, P) */
const BASE_SHAPES: readonly Shape[] = [
  [
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [3, 2],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 2],
    [3, 2],
  ],
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 1],
  ],
];

const ANGLES: readonly RotationAngle[] = [90, 180, 270];

function rotateOnce(shape: Shape): Shape {
  return shape.map(([row, column]) => [column, GRID_SIZE - 1 - row] as Cell);
}

function mirror(shape: Shape): Shape {
  return shape.map(([row, column]) => [row, GRID_SIZE - 1 - column] as Cell);
}

/** 도형을 격자 가운데로 옮겨 회전 전후 위치가 단서가 되지 않게 한다. */
function center(shape: Shape): Shape {
  const rows = shape.map(([row]) => row);
  const columns = shape.map(([, column]) => column);
  const rowOffset = Math.floor((GRID_SIZE - (Math.max(...rows) - Math.min(...rows) + 1)) / 2);
  const columnOffset = Math.floor(
    (GRID_SIZE - (Math.max(...columns) - Math.min(...columns) + 1)) / 2,
  );

  return shape.map(
    ([row, column]) =>
      [
        row - Math.min(...rows) + rowOffset,
        column - Math.min(...columns) + columnOffset,
      ] as Cell,
  );
}

function transform(shape: Shape, angle: RotationAngle, isMirrored: boolean): Shape {
  let next = isMirrored ? mirror(shape) : shape;
  for (let turn = 0; turn < angle / 90; turn += 1) next = rotateOnce(next);
  return center(next);
}

export type RotationQuestion = {
  id: string;
  baseShape: Shape;
  targetShape: Shape;
  angle: RotationAngle;
  isMirrored: boolean;
  startedAt: number;
};

export type RotationTrial = {
  questionId: string;
  angle: RotationAngle;
  isMirrored: boolean;
  answer: RotationAnswer;
  isCorrect: boolean;
  reactionTimeMs: number;
};

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function createRotationQuestion(startedAt: number): RotationQuestion {
  const baseShape = center(pick(BASE_SHAPES));
  const angle = pick(ANGLES);
  const isMirrored = Math.random() < 0.5;

  return {
    id: crypto.randomUUID(),
    baseShape,
    targetShape: transform(baseShape, angle, isMirrored),
    angle,
    isMirrored,
    startedAt,
  };
}

export function getCorrectAnswer(question: RotationQuestion): RotationAnswer {
  return question.isMirrored ? "MIRRORED" : "ROTATED";
}

export type RotationPhase = "INTRO" | "READY" | "ANSWERING" | "FEEDBACK" | "RESULT";

export type RotationState = {
  phase: RotationPhase;
  mode: GameMode;
  question: RotationQuestion | null;
  lastTrial: RotationTrial | null;
  trials: RotationTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type RotationAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; question: RotationQuestion; now: number }
  | { type: "ANSWER"; answer: RotationAnswer; now: number }
  | { type: "NEXT_QUESTION"; question: RotationQuestion; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialRotationState(): RotationState {
  return {
    phase: "INTRO",
    mode: "practice",
    question: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: RotationState, now: number): RotationState {
  return {
    ...state,
    phase: "RESULT",
    question: null,
    lastTrial: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function rotationReducer(state: RotationState, action: RotationAction): RotationState {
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
        phase: "ANSWERING",
        question: action.question,
        lastTrial: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "ANSWER": {
      if (state.phase !== "ANSWERING" || !state.question) return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      const trial: RotationTrial = {
        questionId: state.question.id,
        angle: state.question.angle,
        isMirrored: state.question.isMirrored,
        answer: action.answer,
        isCorrect: action.answer === getCorrectAnswer(state.question),
        reactionTimeMs: Math.round(action.now - state.question.startedAt),
      };

      return {
        ...state,
        phase: "FEEDBACK",
        lastTrial: trial,
        trials: [...state.trials, trial],
      };
    }

    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK") return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }
      return { ...state, phase: "ANSWERING", question: action.question, lastTrial: null };

    case "FINISH":
      if (state.phase !== "ANSWERING" && state.phase !== "FEEDBACK") return state;
      return finish(state, action.now);

    case "RESET":
      return { ...createInitialRotationState(), mode: state.mode };
  }
}

export type RotationResultDetail = {
  byAnswerType: { rotated: AccuracyStat; mirrored: AccuracyStat };
  byAngle: Array<AccuracyStat & { angle: RotationAngle }>;
};

export type RotationGameResult = GameResult<RotationResultDetail> & { gameSlug: "rotation" };

export function createRotationResult({
  mode,
  trials,
  durationMs,
}: {
  mode: GameMode;
  trials: RotationTrial[];
  durationMs: number;
}): RotationGameResult {
  return {
    gameSlug: "rotation",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byAnswerType: {
        rotated: summarizeAccuracy(trials.filter(({ isMirrored }) => !isMirrored)),
        mirrored: summarizeAccuracy(trials.filter(({ isMirrored }) => isMirrored)),
      },
      byAngle: ANGLES.map((angle) => ({
        angle,
        ...summarizeAccuracy(trials.filter((trial) => trial.angle === angle)),
      })),
    },
  };
}
