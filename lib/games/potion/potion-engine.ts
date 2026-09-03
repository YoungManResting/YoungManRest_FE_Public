import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 마법약 만들기: 재료마다 숨은 성공 확률이 다르다.
 * 결과 피드백으로 어느 재료가 더 좋은지 학습해 나가는 게임이다.
 */
export const ROUND_DURATION_MS = 90_000;
export const INGREDIENT_COUNT = 4;

/** 재료에 무작위로 배정되는 성공 확률 */
const SUCCESS_RATES: readonly number[] = [0.85, 0.6, 0.35, 0.12];

export type PotionSetup = {
  /** 재료 index별 성공 확률 */
  successRates: readonly number[];
};

export type PotionQuestion = {
  id: string;
  pair: readonly [number, number];
  startedAt: number;
};

export type PotionTrial = {
  questionId: string;
  selected: number;
  rejected: number;
  /** 확률이 더 높은 재료를 골랐는지 */
  isCorrect: boolean;
  /** 이번 시행에서 마법약이 완성됐는지 */
  succeeded: boolean;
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

export function createPotionSetup(): PotionSetup {
  return { successRates: shuffle(SUCCESS_RATES) };
}

export function createPotionQuestion(startedAt: number): PotionQuestion {
  const [first, second] = shuffle(
    Array.from({ length: INGREDIENT_COUNT }, (_, index) => index),
  ).slice(0, 2);

  return { id: crypto.randomUUID(), pair: [first, second], startedAt };
}

export type PotionPhase = "INTRO" | "READY" | "ANSWERING" | "FEEDBACK" | "RESULT";

export type PotionState = {
  phase: PotionPhase;
  mode: GameMode;
  setup: PotionSetup | null;
  question: PotionQuestion | null;
  lastTrial: PotionTrial | null;
  trials: PotionTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type PotionAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; setup: PotionSetup; question: PotionQuestion; now: number }
  | { type: "ANSWER"; ingredient: number; roll: number; now: number }
  | { type: "NEXT_QUESTION"; question: PotionQuestion; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialPotionState(): PotionState {
  return {
    phase: "INTRO",
    mode: "practice",
    setup: null,
    question: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: PotionState, now: number): PotionState {
  return {
    ...state,
    phase: "RESULT",
    question: null,
    lastTrial: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function potionReducer(state: PotionState, action: PotionAction): PotionState {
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
        setup: action.setup,
        question: action.question,
        lastTrial: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "ANSWER": {
      if (state.phase !== "ANSWERING" || !state.question || !state.setup) return state;
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      const [first, second] = state.question.pair;
      const rejected = action.ingredient === first ? second : first;
      const trial: PotionTrial = {
        questionId: state.question.id,
        selected: action.ingredient,
        rejected,
        isCorrect:
          state.setup.successRates[action.ingredient] > state.setup.successRates[rejected],
        succeeded: action.roll < state.setup.successRates[action.ingredient],
        reactionTimeMs: Math.round(action.now - state.question.startedAt),
      };

      return { ...state, phase: "FEEDBACK", lastTrial: trial, trials: [...state.trials, trial] };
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
      return { ...createInitialPotionState(), mode: state.mode };
  }
}

export type PotionResultDetail = {
  /** 학습 추세를 보기 위한 전반·후반 정확도 */
  byHalf: Record<"first" | "second", AccuracyStat>;
  successCount: number;
  /** 결과 화면에서 공개하는 재료별 실제 성공 확률 */
  successRates: readonly number[];
};

export type PotionGameResult = GameResult<PotionResultDetail> & { gameSlug: "potion" };

export function createPotionResult({
  mode,
  setup,
  trials,
  durationMs,
}: {
  mode: GameMode;
  setup: PotionSetup;
  trials: PotionTrial[];
  durationMs: number;
}): PotionGameResult {
  const half = Math.ceil(trials.length / 2);

  return {
    gameSlug: "potion",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byHalf: {
        first: summarizeAccuracy(trials.slice(0, half)),
        second: summarizeAccuracy(trials.slice(half)),
      },
      successCount: trials.filter(({ succeeded }) => succeeded).length,
      successRates: setup.successRates,
    },
  };
}
