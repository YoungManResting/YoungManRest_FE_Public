import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

/**
 * 약속 정하기: 세 사람의 선택을 기억한 뒤 조건에 맞는 항목을 고른다.
 * 기억한 내용이 맞아도 마지막 조건을 반대로 읽으면 오답이 된다.
 */
export const ROUND_DURATION_MS = 90_000;
export const MEMORIZE_MS = 4_000;
export const PEOPLE_COUNT = 3;

export type AppointmentQuestionType = "COMMON_DAY" | "UNCHOSEN_PLACE";

const NAMES = ["지훈", "서연", "민준", "하윤", "도윤", "수아"];
const DAYS = ["월요일", "화요일", "수요일", "목요일", "금요일"];
const PLACES = ["카페", "도서관", "공원", "식당"];

export type AppointmentPerson = { name: string; picks: readonly string[] };

export type AppointmentQuestion = {
  id: string;
  type: AppointmentQuestionType;
  people: readonly AppointmentPerson[];
  prompt: string;
  options: readonly string[];
  answer: string;
};

export type AppointmentTrial = {
  questionId: string;
  type: AppointmentQuestionType;
  selected: string;
  answer: string;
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

/** 모두가 고른 요일이 정확히 하나가 되도록, 나머지 요일은 한 사람만 고르게 한다. */
function createCommonDayQuestion(names: readonly string[]): AppointmentQuestion {
  const [common, ...rest] = shuffle(DAYS);
  const extras = rest.slice(0, PEOPLE_COUNT);

  return {
    id: crypto.randomUUID(),
    type: "COMMON_DAY",
    people: names.map((name, index) => ({
      name,
      picks: shuffle([common, extras[index]]),
    })),
    prompt: "세 사람 모두가 선택한 요일은?",
    options: DAYS,
    answer: common,
  };
}

/** 세 사람이 서로 다른 장소를 골라 남는 장소가 정확히 하나가 되게 한다. */
function createUnchosenPlaceQuestion(names: readonly string[]): AppointmentQuestion {
  const shuffled = shuffle(PLACES);
  const chosen = shuffled.slice(0, PEOPLE_COUNT);

  return {
    id: crypto.randomUUID(),
    type: "UNCHOSEN_PLACE",
    people: names.map((name, index) => ({ name, picks: [chosen[index]] })),
    prompt: "아무도 선택하지 않은 장소는?",
    options: PLACES,
    answer: shuffled[PEOPLE_COUNT],
  };
}

export function createAppointmentQuestion(): AppointmentQuestion {
  const names = shuffle(NAMES).slice(0, PEOPLE_COUNT);

  return Math.random() < 0.5
    ? createCommonDayQuestion(names)
    : createUnchosenPlaceQuestion(names);
}

export type AppointmentPhase =
  | "INTRO"
  | "READY"
  | "MEMORIZE"
  | "ANSWERING"
  | "FEEDBACK"
  | "RESULT";

export type AppointmentState = {
  phase: AppointmentPhase;
  mode: GameMode;
  question: AppointmentQuestion | null;
  answerStartedAt: number | null;
  lastTrial: AppointmentTrial | null;
  trials: AppointmentTrial[];
  roundEndsAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
};

export type AppointmentAction =
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "START" }
  | { type: "START_ROUND"; question: AppointmentQuestion; now: number }
  | { type: "SHOW_QUESTION"; now: number }
  | { type: "ANSWER"; option: string; now: number }
  | { type: "NEXT_QUESTION"; question: AppointmentQuestion }
  | { type: "FINISH"; now: number }
  | { type: "RESET" };

const IN_ROUND_PHASES: readonly AppointmentPhase[] = [
  "MEMORIZE",
  "ANSWERING",
  "FEEDBACK",
];

export function createInitialAppointmentState(): AppointmentState {
  return {
    phase: "INTRO",
    mode: "practice",
    question: null,
    answerStartedAt: null,
    lastTrial: null,
    trials: [],
    roundEndsAt: null,
    startedAt: null,
    finishedAt: null,
  };
}

function finish(state: AppointmentState, now: number): AppointmentState {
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

export function appointmentReducer(
  state: AppointmentState,
  action: AppointmentAction,
): AppointmentState {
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
        phase: "MEMORIZE",
        question: action.question,
        answerStartedAt: null,
        lastTrial: null,
        roundEndsAt: action.now + ROUND_DURATION_MS,
        startedAt: action.now,
      };

    case "SHOW_QUESTION":
      if (state.phase !== "MEMORIZE") return state;
      return { ...state, phase: "ANSWERING", answerStartedAt: action.now };

    case "ANSWER": {
      if (state.phase !== "ANSWERING" || !state.question || state.answerStartedAt === null) {
        return state;
      }
      if (state.roundEndsAt !== null && action.now >= state.roundEndsAt) {
        return finish(state, action.now);
      }

      const trial: AppointmentTrial = {
        questionId: state.question.id,
        type: state.question.type,
        selected: action.option,
        answer: state.question.answer,
        isCorrect: action.option === state.question.answer,
        reactionTimeMs: Math.round(action.now - state.answerStartedAt),
      };

      return { ...state, phase: "FEEDBACK", lastTrial: trial, trials: [...state.trials, trial] };
    }

    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK") return state;
      return {
        ...state,
        phase: "MEMORIZE",
        question: action.question,
        answerStartedAt: null,
        lastTrial: null,
      };

    case "FINISH":
      if (!IN_ROUND_PHASES.includes(state.phase)) return state;
      return finish(state, action.now);

    case "RESET":
      return { ...createInitialAppointmentState(), mode: state.mode };
  }
}

export type AppointmentResultDetail = {
  byQuestionType: Record<"commonDay" | "unchosenPlace", AccuracyStat>;
};

export type AppointmentGameResult = GameResult<AppointmentResultDetail> & {
  gameSlug: "appointment";
};

export function createAppointmentResult({
  mode,
  trials,
  durationMs,
}: {
  mode: GameMode;
  trials: AppointmentTrial[];
  durationMs: number;
}): AppointmentGameResult {
  return {
    gameSlug: "appointment",
    mode,
    durationMs,
    ...summarizeTrials(trials),
    detail: {
      byQuestionType: {
        commonDay: summarizeAccuracy(trials.filter(({ type }) => type === "COMMON_DAY")),
        unchosenPlace: summarizeAccuracy(trials.filter(({ type }) => type === "UNCHOSEN_PLACE")),
      },
    },
  };
}
