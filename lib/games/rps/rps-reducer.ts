import { getCorrectHand } from "@/lib/games/rps/rps-question-factory";
import type { Hand, RpsQuestion, RpsResponse, RpsRound } from "@/lib/games/rps/rps-types";
import type { GameMode } from "@/lib/games/shared/game-types";

export const ALL_ROUNDS: readonly RpsRound[] = [1, 2, 3];
export const PRACTICE_QUESTION_MS = 5_000;
export const PRACTICE_DURATION_MS = 20_000;
export function rpsRoundDuration(mode: GameMode, round: RpsRound): number {
  return mode === "practice" ? PRACTICE_DURATION_MS : ROUND_DURATION_MS[round];
}

export const ROUND_DURATION_MS: Record<RpsRound, number> = {
  1: 40_000,
  2: 40_000,
  3: 100_000,
};

export type RpsPhase =
  | "INTRO"
  | "ROUND_INTRO"
  | "QUESTION_CUE"
  | "ANSWERING"
  | "ANSWER_EVALUATED"
  | "ROUND_FINISHED"
  | "RESULT";

export type RpsState = {
  phase: RpsPhase;
  mode: GameMode;
  rounds: readonly RpsRound[];
  roundIndex: number;
  question: RpsQuestion | null;
  /** 연습 모드 피드백에 사용하는 직전 응답 */
  lastResponse: RpsResponse | null;
  responses: RpsResponse[];
  /** 현재 라운드가 끝나는 시각(`performance.now()` 기준) */
  roundEndsAt: number | null;
  pausedRemainingMs: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type RpsAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; question: RpsQuestion; now: number }
  | { type: "REVEAL_QUESTION"; questionId: string; now: number }
  | { type: "SUBMIT_ANSWER"; questionId: string; hand: Hand | null; now: number }
  | { type: "NEXT_QUESTION"; questionId: string; question: RpsQuestion; now: number }
  | { type: "FINISH_ROUND"; now: number }
  | { type: "NEXT_ROUND"; now: number }
  | { type: "RESET" };

const IN_ROUND_PHASES: readonly RpsPhase[] = ["QUESTION_CUE", "ANSWERING", "ANSWER_EVALUATED"];

export function createInitialRpsState(): RpsState {
  return {
    phase: "INTRO",
    mode: "practice",
    rounds: ALL_ROUNDS,
    roundIndex: 0,
    question: null,
    lastResponse: null,
    responses: [],
    roundEndsAt: null,
    pausedRemainingMs: null,
    startedAt: null,
    finishedAt: null,
  };
}

/** 라운드 시간이 끝나면 진행 중이던 문항은 응답 없이 버린다. */
function finishRound(state: RpsState): RpsState {
  return {
    ...state,
    phase: "ROUND_FINISHED",
    question: null,
    lastResponse: null,
    roundEndsAt: null,
  };
}

function isRoundOver(state: RpsState, now: number) {
  return state.roundEndsAt !== null && now >= state.roundEndsAt;
}

export function rpsReducer(state: RpsState, action: RpsAction): RpsState {
  switch (action.type) {
    case "SELECT_MODE": {
      if (state.phase !== "INTRO") return state;
      return {
        ...state,
        mode: action.mode,
      };
    }

    case "START": {
      if (state.phase !== "INTRO") return state;
      const rounds: readonly RpsRound[] = state.mode === "practice" ? [3] : ALL_ROUNDS;

      return {
        ...state,
        phase: "ROUND_INTRO",
        rounds,
        roundIndex: 0,
        question: null,
        lastResponse: null,
        responses: [],
        roundEndsAt: null,
        startedAt: null,
        finishedAt: null,
      };
    }

    case "START_ROUND": {
      if (state.phase !== "ROUND_INTRO" || action.question.round !== state.rounds[state.roundIndex]) return state;
      const round = state.rounds[state.roundIndex];

      return {
        ...state,
        phase: "QUESTION_CUE",
        question: action.question,
        lastResponse: null,
        roundEndsAt: action.now + rpsRoundDuration(state.mode, round),
        startedAt: state.startedAt ?? action.now,
      };
    }

    case "REVEAL_QUESTION": {
      if (state.phase !== "QUESTION_CUE" || !state.question || state.question.id !== action.questionId) return state;
      if (isRoundOver(state, action.now)) return finishRound(state);
      return {
        ...state,
        phase: "ANSWERING",
        question: { ...state.question, startedAt: action.now },
      };
    }

    case "SUBMIT_ANSWER": {
      // 답변 가능 상태가 아니거나 이미 판정된 문항의 입력은 무시한다.
      if (state.phase !== "ANSWERING" || !state.question || state.question.id !== action.questionId) return state;
      if (action.now < state.question.startedAt) return state;
      if (isRoundOver(state, action.now)) return finishRound(state);
      const timedOut = state.mode === "practice" && action.now >= state.question.startedAt + PRACTICE_QUESTION_MS;
      if (action.hand === null && !timedOut) return state;
      const selectedHand = timedOut ? null : action.hand;

      const correctHand = getCorrectHand(state.question);
      const response: RpsResponse = {
        questionId: state.question.id,
        round: state.question.round,
        perspective: state.question.perspective,
        selectedHand,
        correctHand,
        isCorrect: selectedHand === correctHand,
        reactionTimeMs: selectedHand === null ? null : Math.round(Math.max(0, action.now - state.question.startedAt)),
      };

      return {
        ...state,
        phase: "ANSWER_EVALUATED",
        lastResponse: response,
        responses: [...state.responses, response],
        pausedRemainingMs: state.mode === "practice" ? Math.max(0, state.roundEndsAt! - action.now) : null,
        roundEndsAt: state.mode === "practice" ? null : state.roundEndsAt,
      };
    }

    case "NEXT_QUESTION": {
      if (state.phase !== "ANSWER_EVALUATED" || !state.question || action.questionId !== state.question.id || action.question.round !== state.rounds[state.roundIndex]) return state;
      if (isRoundOver(state, action.now)) return finishRound(state);
      return { ...state, phase: "QUESTION_CUE", question: action.question, lastResponse: null,
        roundEndsAt: state.pausedRemainingMs !== null ? action.now + state.pausedRemainingMs : state.roundEndsAt,
        pausedRemainingMs: null };
    }

    case "FINISH_ROUND": {
      if (!IN_ROUND_PHASES.includes(state.phase) || !isRoundOver(state, action.now)) return state;
      return finishRound(state);
    }

    case "NEXT_ROUND": {
      if (state.phase !== "ROUND_FINISHED") return state;
      const nextIndex = state.roundIndex + 1;

      if (nextIndex >= state.rounds.length) {
        return { ...state, phase: "RESULT", finishedAt: action.now };
      }

      return { ...state, phase: "ROUND_INTRO", roundIndex: nextIndex };
    }

    case "RESET": {
      return { ...createInitialRpsState(), mode: state.mode };
    }
  }
}
