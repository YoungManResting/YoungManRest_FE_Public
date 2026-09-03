import { getCorrectHand } from "@/lib/games/rps/rps-question-factory";
import type { Hand, RpsQuestion, RpsResponse, RpsRound } from "@/lib/games/rps/rps-types";
import type { GameMode } from "@/lib/games/shared/game-types";

export const ALL_ROUNDS: readonly RpsRound[] = [1, 2, 3];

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
  /** 연습 모드에서 고른 단일 라운드. `null`이면 전체 라운드를 진행한다. */
  selectedRound: RpsRound | null;
  rounds: readonly RpsRound[];
  roundIndex: number;
  question: RpsQuestion | null;
  /** 연습 모드 피드백에 사용하는 직전 응답 */
  lastResponse: RpsResponse | null;
  responses: RpsResponse[];
  /** 현재 라운드가 끝나는 시각(`performance.now()` 기준) */
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type RpsAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "SELECT_ROUND"; round: RpsRound | null }
  | { type: "START" }
  | { type: "START_ROUND"; question: RpsQuestion; now: number }
  | { type: "REVEAL_QUESTION"; now: number }
  | { type: "SUBMIT_ANSWER"; hand: Hand; now: number }
  | { type: "NEXT_QUESTION"; question: RpsQuestion; now: number }
  | { type: "FINISH_ROUND" }
  | { type: "NEXT_ROUND"; now: number }
  | { type: "RESET" };

const IN_ROUND_PHASES: readonly RpsPhase[] = ["QUESTION_CUE", "ANSWERING", "ANSWER_EVALUATED"];

export function createInitialRpsState(): RpsState {
  return {
    phase: "INTRO",
    mode: "practice",
    selectedRound: null,
    rounds: ALL_ROUNDS,
    roundIndex: 0,
    question: null,
    lastResponse: null,
    responses: [],
    roundEndsAt: null,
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
        selectedRound: action.mode === "practice" ? state.selectedRound : null,
      };
    }

    case "SELECT_ROUND": {
      if (state.phase !== "INTRO" || state.mode !== "practice") return state;
      return { ...state, selectedRound: action.round };
    }

    case "START": {
      const rounds =
        state.mode === "practice" && state.selectedRound ? [state.selectedRound] : ALL_ROUNDS;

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
      if (state.phase !== "ROUND_INTRO") return state;
      const round = state.rounds[state.roundIndex];

      return {
        ...state,
        phase: "QUESTION_CUE",
        question: action.question,
        lastResponse: null,
        roundEndsAt: action.now + ROUND_DURATION_MS[round],
        startedAt: state.startedAt ?? action.now,
      };
    }

    case "REVEAL_QUESTION": {
      if (state.phase !== "QUESTION_CUE" || !state.question) return state;
      return {
        ...state,
        phase: "ANSWERING",
        question: { ...state.question, startedAt: action.now },
      };
    }

    case "SUBMIT_ANSWER": {
      // 답변 가능 상태가 아니거나 이미 판정된 문항의 입력은 무시한다.
      if (state.phase !== "ANSWERING" || !state.question) return state;
      if (isRoundOver(state, action.now)) return finishRound(state);

      const correctHand = getCorrectHand(state.question);
      const response: RpsResponse = {
        questionId: state.question.id,
        round: state.question.round,
        perspective: state.question.perspective,
        selectedHand: action.hand,
        correctHand,
        isCorrect: action.hand === correctHand,
        reactionTimeMs: Math.round(action.now - state.question.startedAt),
      };

      return {
        ...state,
        phase: "ANSWER_EVALUATED",
        lastResponse: response,
        responses: [...state.responses, response],
      };
    }

    case "NEXT_QUESTION": {
      if (state.phase !== "ANSWER_EVALUATED") return state;
      if (isRoundOver(state, action.now)) return finishRound(state);
      return { ...state, phase: "QUESTION_CUE", question: action.question, lastResponse: null };
    }

    case "FINISH_ROUND": {
      if (!IN_ROUND_PHASES.includes(state.phase)) return state;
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
      return { ...createInitialRpsState(), mode: state.mode, selectedRound: state.selectedRound };
    }
  }
}
