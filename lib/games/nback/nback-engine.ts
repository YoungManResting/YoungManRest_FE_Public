import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 도형 순서 기억하기(N-back): 도형이 하나씩 지나가고,
 * n번째 전 도형과 같을 때만 반응한다.
 */
export const ROUND_DURATION_MS = 60_000;
export const STIMULUS_MS = 1_200;
export const GAP_MS = 400;

export type ShapeKind = "CIRCLE" | "SQUARE" | "TRIANGLE" | "STAR" | "DIAMOND";
export type NbackLevel = 1 | 2;

export const SHAPES: readonly ShapeKind[] = [
  "CIRCLE",
  "SQUARE",
  "TRIANGLE",
  "STAR",
  "DIAMOND",
];

/** 목표(같은 도형)가 이 비율로 섞이도록 다음 도형을 뽑는다. */
const TARGET_RATE = 0.3;

export type NbackTrial = {
  index: number;
  isTarget: boolean;
  pressed: boolean;
  isCorrect: boolean;
  reactionTimeMs: number | null;
};

export function createNbackShape(
  sequence: readonly ShapeKind[],
  level: NbackLevel,
): ShapeKind {
  const targetIndex = sequence.length - level;
  const target = targetIndex >= 0 ? sequence[targetIndex] : null;

  if (target && Math.random() < TARGET_RATE) return target;

  const candidates = SHAPES.filter((shape) => shape !== target);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export type NbackPhase = "INTRO" | "READY" | "SHOWING" | "GAP" | "RESULT";

export type NbackState = {
  phase: NbackPhase;
  mode: GameMode;
  level: NbackLevel;
  sequence: ShapeKind[];
  /** 현재 자극이 화면에 나온 시각(`performance.now()` 기준) */
  stimulusStartedAt: number | null;
  pressedAt: number | null;
  lastTrial: NbackTrial | null;
  trials: NbackTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type NbackAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "SELECT_LEVEL"; level: NbackLevel }
  | { type: "START" }
  | { type: "START_ROUND"; shape: ShapeKind; now: number }
  | { type: "PRESS"; now: number }
  | { type: "HIDE_STIMULUS" }
  | { type: "ADVANCE"; shape: ShapeKind; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialNbackState(): NbackState {
  return {
    phase: "INTRO",
    mode: "practice",
    level: 1,
    sequence: [],
    stimulusStartedAt: null,
    pressedAt: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

/** 방금 지나간 자극을 채점한다. n번째 전 자극이 없는 초반 자극은 채점하지 않는다. */
function evaluateCurrent(state: NbackState): NbackTrial | null {
  const index = state.sequence.length - 1;
  if (index < state.level || state.stimulusStartedAt === null) return null;

  const isTarget = state.sequence[index] === state.sequence[index - state.level];
  const pressed = state.pressedAt !== null;

  return {
    index,
    isTarget,
    pressed,
    isCorrect: pressed === isTarget,
    reactionTimeMs:
      state.pressedAt === null ? null : Math.round(state.pressedAt - state.stimulusStartedAt),
  };
}

function finish(state: NbackState, now: number): NbackState {
  return {
    ...state,
    phase: "RESULT",
    stimulusStartedAt: null,
    pressedAt: null,
    lastTrial: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function nbackReducer(state: NbackState, action: NbackAction): NbackState {
  switch (action.type) {
    case "SELECT_MODE":
      return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;

    case "SELECT_LEVEL":
      return state.phase === "INTRO" ? { ...state, level: action.level } : state;

    case "START":
      return state.phase === "INTRO"
        ? {
            ...state,
            phase: "READY",
            sequence: [],
            trials: [],
            lastTrial: null,
            startedAt: null,
            finishedAt: null,
          }
        : state;

    case "START_ROUND":
      if (state.phase !== "READY") return state;
      return {
        ...state,
        phase: "SHOWING",
        sequence: [action.shape],
        stimulusStartedAt: action.now,
        pressedAt: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "PRESS":
      // 한 자극에는 첫 입력만 반영한다.
      if (state.phase !== "SHOWING" && state.phase !== "GAP") return state;
      if (state.pressedAt !== null) return state;
      return { ...state, pressedAt: action.now };

    case "HIDE_STIMULUS":
      return state.phase === "SHOWING" ? { ...state, phase: "GAP" } : state;

    case "ADVANCE": {
      if (state.phase !== "SHOWING" && state.phase !== "GAP") return state;

      const trial = evaluateCurrent(state);
      const trials = trial ? [...state.trials, trial] : state.trials;

      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return { ...finish(state, action.now), trials };
      }

      return {
        ...state,
        phase: "SHOWING",
        sequence: [...state.sequence, action.shape],
        stimulusStartedAt: action.now,
        pressedAt: null,
        lastTrial: trial,
        trials,
      };
    }

    case "FINISH": {
      if (state.phase !== "SHOWING" && state.phase !== "GAP") return state;
      return finish(state, action.now);
    }

    case "RESET":
      return { ...createInitialNbackState(), mode: state.mode, level: state.level };
  }
}

export type NbackResultDetail = {
  level: NbackLevel;
  byStimulus: { target: AccuracyStat; nonTarget: AccuracyStat };
  /** 반응해야 할 때 놓친 횟수와 반응하지 않아야 할 때 누른 횟수 */
  missCount: number;
  falseAlarmCount: number;
};

export type NbackGameResult = GameResult<NbackResultDetail> & { gameSlug: "nback" };

export function createNbackResult({
  mode,
  level,
  trials,
  durationMs,
}: {
  mode: GameMode;
  level: NbackLevel;
  trials: NbackTrial[];
  durationMs: number;
}): NbackGameResult {
  return {
    gameSlug: "nback",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      level,
      byStimulus: {
        target: summarizeAccuracy(trials.filter(({ isTarget }) => isTarget)),
        nonTarget: summarizeAccuracy(trials.filter(({ isTarget }) => !isTarget)),
      },
      missCount: trials.filter(({ isTarget, pressed }) => isTarget && !pressed).length,
      falseAlarmCount: trials.filter(({ isTarget, pressed }) => !isTarget && pressed).length,
    },
  };
}
