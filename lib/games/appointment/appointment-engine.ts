import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const PERSON_DURATION_MS = 1_000;
export const ANSWER_DURATION_MS = 3_000;
export const QUESTIONS_PER_ROUND = 10;
export const ROUNDS = ["weekday", "place", "menu", "bus"] as const;
export type AppointmentRound = (typeof ROUNDS)[number];
export const ROUND_LABELS: Record<AppointmentRound, string> = { weekday: "요일", place: "위치", menu: "메뉴", bus: "버스 번호" };
export const PROMPTS: Record<AppointmentRound, string> = {
  weekday: "약속 요일을 언제로 잡으면 좋을까요?", place: "어떤 장소에서 만나면 될까요?",
  menu: "어떤 메뉴를 선택하면 좋을까요?", bus: "누구도 탑승하지 않은 버스 번호는 몇 번일까요?",
};
export const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
export const MENUS = ["우동", "떡볶이", "비빔밥", "김밥", "스파게티", "생선구이", "찌개", "돈가스", "피자", "짬뽕", "만두", "초밥"];
export const PEOPLE = ["영희", "철수", "미미"];
export type AppointmentQuestion = {
  id: string; round: AppointmentRound; index: number; memoryLoad: number;
  people: Array<{ name: string; picks: string[] }>; options: string[]; answer: string;
};
function shuffle<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createAppointmentQuestion(round: AppointmentRound, index: number, mode: GameMode = "real"): AppointmentQuestion {
  if (round === "bus") {
    const numbers = shuffle([
      ...shuffle(Array.from({ length: 9 }, (_, i) => String(i + 1))).slice(0, 2),
      ...shuffle(Array.from({ length: 90 }, (_, i) => String(i + 10))).slice(0, 3),
      ...shuffle(Array.from({ length: 900 }, (_, i) => String(i + 100))).slice(0, 2),
    ]);
    const used = numbers.slice(0, 6);
    const answer = numbers[6];
    return {
      id: crypto.randomUUID(), round, index, memoryLoad: 2,
      people: PEOPLE.map((name, i) => ({ name, picks: used.slice(i * 2, i * 2 + 2) })),
      // 공개 맛보기에는 5개·6개 보기가 모두 등장한다. 전체 문항의 전환 시점은
      // 다른 유형과 같은 기존 난이도 기준(6번째 문항)을 사용한다.
      options: shuffle([answer, ...shuffle(used).slice(0, mode === "practice" || index >= 5 ? 5 : 4)]), answer,
    };
  }
  const memoryLoad = mode === "practice" ? round === "weekday" ? 3 : 4 : index < 5 ? 3 : 4;
  const pool = round === "weekday" ? DAYS : round === "place" ? Array.from({ length: 16 }, (_, i) => String(i)) : MENUS;
  const [answer, ...rest] = shuffle(pool);
  // 처음 두 사람에게 공통 오답도 주고, 세 번째 사람의 정보로 최종 정답을 가려낸다.
  const first = rest.slice(0, memoryLoad - 1);
  const second = [first[0], ...rest.slice(memoryLoad - 1, memoryLoad * 2 - 3)];
  const third = shuffle(rest.filter((value) => value !== first[0])).slice(0, memoryLoad - 1);
  return {
    id: crypto.randomUUID(), round, index, memoryLoad,
    people: [first, second, third].map((picks, i) => ({ name: PEOPLE[i], picks: shuffle([answer, ...picks]) })),
    options: round === "menu" ? shuffle([answer, ...rest.slice(0, 7)]) : [...pool], answer,
  };
}
export type AppointmentTrial = {
  questionId: string; round: AppointmentRound; memoryLoad: number; selected: string | null;
  answer: string; isCorrect: boolean; timedOut: boolean; reactionTimeMs: number | null;
};
export type AppointmentState = {
  phase: "INTRO" | "READY" | "MEMORIZE" | "ANSWERING" | "FEEDBACK" | "ROUND_END" | "RESULT";
  mode: GameMode; roundIndex: number; question: AppointmentQuestion | null; personIndex: number;
  questionStartedAt: number | null; deadline: number | null; trials: AppointmentTrial[];
  startedAt: number | null; finishedAt: number | null;
};
export type AppointmentAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" }
  | { type: "START_ROUND"; question: AppointmentQuestion; now: number }
  | { type: "TICK"; questionId: string; now: number }
  | { type: "ANSWER"; questionId: string; option: string; now: number }
  | { type: "NEXT_QUESTION"; questionId: string; question: AppointmentQuestion; now: number }
  | { type: "NEXT_ROUND"; now: number };
export function createInitialAppointmentState(): AppointmentState {
  return { phase: "INTRO", mode: "practice", roundIndex: 0, question: null, personIndex: 0, questionStartedAt: null, deadline: null, trials: [], startedAt: null, finishedAt: null };
}
function startQuestion(state: AppointmentState, question: AppointmentQuestion, now: number): AppointmentState {
  return { ...state, phase: "MEMORIZE", question, personIndex: 0, questionStartedAt: now, deadline: now + PERSON_DURATION_MS, startedAt: state.startedAt ?? now };
}
function answerQuestion(state: AppointmentState, selected: string | null, now: number): AppointmentState {
  const question = state.question!;
  const trial: AppointmentTrial = {
    questionId: question.id, round: question.round, memoryLoad: question.memoryLoad, selected,
    answer: question.answer, isCorrect: selected === question.answer, timedOut: selected === null,
    reactionTimeMs: selected === null ? null : Math.round(Math.max(0, now - state.questionStartedAt! - 3 * PERSON_DURATION_MS)),
  };
  return { ...state, phase: "FEEDBACK", deadline: null, trials: [...state.trials, trial] };
}
export function appointmentReducer(state: AppointmentState, action: AppointmentAction): AppointmentState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "START_ROUND": return state.phase === "READY" && action.question.round === ROUNDS[state.roundIndex] && action.question.index === 0 ? startQuestion(state, action.question, action.now) : state;
    case "TICK": {
      if (!state.question || action.questionId !== state.question.id || state.questionStartedAt === null || state.deadline === null || action.now < state.deadline || (state.phase !== "MEMORIZE" && state.phase !== "ANSWERING")) return state;
      const elapsed = Math.max(0, action.now - state.questionStartedAt);
      if (elapsed >= 3 * PERSON_DURATION_MS + ANSWER_DURATION_MS) return answerQuestion(state, null, action.now);
      if (elapsed >= 3 * PERSON_DURATION_MS) return { ...state, phase: "ANSWERING", deadline: state.questionStartedAt + 3 * PERSON_DURATION_MS + ANSWER_DURATION_MS };
      const personIndex = Math.floor(elapsed / PERSON_DURATION_MS);
      return { ...state, personIndex, deadline: state.questionStartedAt + (personIndex + 1) * PERSON_DURATION_MS };
    }
    case "ANSWER":
      if (state.phase !== "ANSWERING" || !state.question || state.question.id !== action.questionId || !state.question.options.includes(action.option) || state.questionStartedAt === null || action.now < state.questionStartedAt + 3 * PERSON_DURATION_MS) return state;
      return answerQuestion(state, state.deadline !== null && action.now >= state.deadline ? null : action.option, action.now);
    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK" || !state.question || action.questionId !== state.question.id) return state;
      if (state.mode === "practice") {
        if (state.roundIndex === ROUNDS.length - 1) return { ...state, phase: "ROUND_END" };
        if (action.question.round !== ROUNDS[state.roundIndex + 1] || action.question.index !== 0) return state;
        return startQuestion({ ...state, roundIndex: state.roundIndex + 1 }, action.question, action.now);
      }
      if (action.question.round !== state.question.round || action.question.index !== state.question.index + 1) return state;
      return state.question.index + 1 >= QUESTIONS_PER_ROUND ? { ...state, phase: "ROUND_END" } : startQuestion(state, action.question, action.now);
    case "NEXT_ROUND":
      if (state.phase !== "ROUND_END") return state;
      return state.roundIndex === ROUNDS.length - 1 ? { ...state, phase: "RESULT", finishedAt: action.now, question: null }
        : { ...state, phase: "READY", roundIndex: state.roundIndex + 1, question: null };
    case "RESET": return { ...createInitialAppointmentState(), mode: state.mode };
  }
}
export function createAppointmentResult({ mode, trials, durationMs }: { mode: GameMode; trials: AppointmentTrial[]; durationMs: number }) {
  return { gameSlug: "appointment", mode, durationMs, ...summarizeTrials(trials),
    detail: { version: 2, timeoutCount: trials.filter((trial) => trial.timedOut).length,
      byRound: ROUNDS.map((round) => ({ round, ...summarizeAccuracy(trials.filter((trial) => trial.round === round)) })) },
  } satisfies GameResult;
}
