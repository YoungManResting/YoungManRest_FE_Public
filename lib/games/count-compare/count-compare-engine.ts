import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/** 개수 비교: 두 영역 중 도형이 더 많은 쪽을 빠르게 고른다. */
export const ROUND_DURATION_MS = 60_000;

export type Side = "LEFT" | "RIGHT";
/** 두 영역의 수량 차이가 클수록 쉽다. */
export type CountDifficulty = "EASY" | "HARD";

export type Dot = { id: number; x: number; y: number; size: number };

export type CountQuestion = {
  id: string;
  difficulty: CountDifficulty;
  left: readonly Dot[];
  right: readonly Dot[];
  answer: Side;
  startedAt: number;
};

export type CountTrial = {
  questionId: string;
  difficulty: CountDifficulty;
  selected: Side;
  answer: Side;
  isCorrect: boolean;
  reactionTimeMs: number;
};

function randomInt(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** 겹침을 줄이려고 몇 번만 다시 뽑고, 실패하면 그대로 배치한다. */
function createDots(count: number): Dot[] {
  const dots: Dot[] = [];

  for (let index = 0; index < count; index += 1) {
    let x = 0;
    let y = 0;

    for (let attempt = 0; attempt < 12; attempt += 1) {
      x = randomInt(8, 92);
      y = randomInt(8, 92);
      const isTooClose = dots.some(
        (dot) => Math.hypot(dot.x - x, dot.y - y) < 13,
      );
      if (!isTooClose) break;
    }

    dots.push({ id: index, x, y, size: randomInt(9, 13) });
  }

  return dots;
}

export function createCountQuestion(startedAt: number): CountQuestion {
  const difficulty: CountDifficulty = Math.random() < 0.5 ? "EASY" : "HARD";
  const smaller = randomInt(12, 22);
  const gapRatio = difficulty === "EASY" ? 0.35 + Math.random() * 0.3 : 0.1 + Math.random() * 0.08;
  const larger = Math.max(smaller + 2, Math.round(smaller * (1 + gapRatio)));
  const answer: Side = Math.random() < 0.5 ? "LEFT" : "RIGHT";

  return {
    id: crypto.randomUUID(),
    difficulty,
    left: createDots(answer === "LEFT" ? larger : smaller),
    right: createDots(answer === "RIGHT" ? larger : smaller),
    answer,
    startedAt,
  };
}

export type CountPhase = "INTRO" | "READY" | "ANSWERING" | "FEEDBACK" | "RESULT";

export type CountState = {
  phase: CountPhase;
  mode: GameMode;
  question: CountQuestion | null;
  lastTrial: CountTrial | null;
  trials: CountTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type CountAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; question: CountQuestion; now: number }
  | { type: "ANSWER"; side: Side; now: number }
  | { type: "NEXT_QUESTION"; question: CountQuestion; now: number }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

export function createInitialCountState(): CountState {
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

function finish(state: CountState, now: number): CountState {
  return {
    ...state,
    phase: "RESULT",
    question: null,
    lastTrial: null,
    roundEndsAt: null,
    finishedAt: now,
  };
}

export function countCompareReducer(state: CountState, action: CountAction): CountState {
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

      const trial: CountTrial = {
        questionId: state.question.id,
        difficulty: state.question.difficulty,
        selected: action.side,
        answer: state.question.answer,
        isCorrect: action.side === state.question.answer,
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
      return { ...createInitialCountState(), mode: state.mode };
  }
}

export type CountResultDetail = {
  byDifficulty: Record<Lowercase<CountDifficulty>, AccuracyStat>;
};

export type CountGameResult = GameResult<CountResultDetail> & { gameSlug: "count-compare" };

export function createCountResult({
  mode,
  trials,
  durationMs,
}: {
  mode: GameMode;
  trials: CountTrial[];
  durationMs: number;
}): CountGameResult {
  return {
    gameSlug: "count-compare",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byDifficulty: {
        easy: summarizeAccuracy(trials.filter(({ difficulty }) => difficulty === "EASY")),
        hard: summarizeAccuracy(trials.filter(({ difficulty }) => difficulty === "HARD")),
      },
    },
  };
}
