import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const QUESTION_COUNT = 46;
export const PRACTICE_QUESTION_COUNT = 4;
export function countQuestionCount(mode: GameMode): number {
  return mode === "practice" ? PRACTICE_QUESTION_COUNT : QUESTION_COUNT;
}
export const SHOW_MS = 1_000;
export const ANSWER_MS = 3_000;
export const WORD_PAIRS = [["맑음", "흐림"], ["불편", "편안"], ["여유", "절박"], ["많음", "적음"], ["높음", "낮음"], ["성공", "실패"], ["행복", "슬픔"], ["시작", "종료"], ["빠름", "느림"], ["증가", "감소"]] as const;
export type WordPosition = { x: number; y: number; size: 14 | 18 | 24 };
export type WordCloud = { word: string; positions: WordPosition[] };
export type CountQuestion = { id: string; index: number; left: WordCloud; right: WordCloud; options: [string, string]; answer: string; difference: number };
export type CountTrial = { questionId: string; index: number; selected: string | null; answer: string; leftWord: string; rightWord: string; leftCount: number; rightCount: number; difference: number; isCorrect: boolean; timedOut: boolean; reactionTimeMs: number | null };
function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  return items;
}
/** 480×380 논리 좌표. 최대 크기 글자도 겹치지 않는 셀 안에서 위치를 흩뜨린다. */
export function createWordPositions(count: number): WordPosition[] {
  return shuffle(Array.from({ length: 48 }, (_, i) => i)).slice(0, count).map((cell) => ({
    x: 40 + cell % 6 * 80 + (Math.random() - 0.5) * 26,
    y: 24 + Math.floor(cell / 6) * 47 + (Math.random() - 0.5) * 18,
    size: ([14, 18, 24] as const)[Math.floor(Math.random() * 3)],
  }));
}
export function createCountQuestion(index: number, mode: GameMode = "real"): CountQuestion {
  const progress = Math.min(index, countQuestionCount(mode) - 1) / (countQuestionCount(mode) - 1);
  const smaller = Math.min(41, 16 + Math.round(progress * 23) + Math.floor(Math.random() * 3));
  const difference = progress < 0.2 ? 5 + Math.floor(Math.random() * 3)
    : mode === "practice" ? (index === 1 ? 3 : 1) + Math.floor(Math.random() * 2)
      : Math.random() < 0.25 ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 2);
  const [leftWord, rightWord] = shuffle([...WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)]]);
  const leftLarger = Math.random() < 0.5;
  const left = { word: leftWord, positions: createWordPositions(smaller + (leftLarger ? difference : 0)) };
  const right = { word: rightWord, positions: createWordPositions(smaller + (leftLarger ? 0 : difference)) };
  return { id: crypto.randomUUID(), index, left, right, options: shuffle([leftWord, rightWord]) as [string, string], answer: leftLarger ? leftWord : rightWord, difference };
}
export type CountState = { phase: "INTRO" | "READY" | "SHOWING" | "ANSWERING" | "FEEDBACK" | "COMPLETE" | "RESULT"; mode: GameMode; question: CountQuestion | null; deadline: number | null; answerStartedAt: number | null; trials: CountTrial[]; startedAt: number | null; finishedAt: number | null };
export type CountAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" } | { type: "SHOW_RESULT" }
  | { type: "START_ROUND"; question: CountQuestion; now: number }
  | { type: "TICK"; questionId: string; phase: CountState["phase"]; now: number }
  | { type: "ANSWER"; questionId: string; word: string; now: number }
  | { type: "NEXT_QUESTION"; questionId: string; question: CountQuestion; now: number };
export function createInitialCountState(): CountState {
  return { phase: "INTRO", mode: "practice", question: null, deadline: null, answerStartedAt: null, trials: [], startedAt: null, finishedAt: null };
}
function respond(state: CountState, now: number, selected: string | null): CountState {
  const q = state.question!;
  const trial: CountTrial = { questionId: q.id, index: q.index, selected, answer: q.answer, leftWord: q.left.word, rightWord: q.right.word, leftCount: q.left.positions.length, rightCount: q.right.positions.length, difference: q.difference, isCorrect: selected === q.answer, timedOut: selected === null, reactionTimeMs: selected === null ? null : Math.round(now - state.answerStartedAt!) };
  return { ...state, phase: "FEEDBACK", deadline: null, trials: [...state.trials, trial] };
}
export function countCompareReducer(state: CountState, action: CountAction): CountState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "RESET": return { ...createInitialCountState(), mode: state.mode };
    case "START_ROUND": return state.phase === "READY" && action.question.index === 0 ? { ...state, phase: "SHOWING", question: action.question, deadline: action.now + SHOW_MS, startedAt: action.now } : state;
    case "TICK":
      if (state.question?.id !== action.questionId || state.phase !== action.phase || state.deadline === null || action.now < state.deadline) return state;
      if (state.phase === "SHOWING") return { ...state, phase: "ANSWERING", answerStartedAt: action.now, deadline: action.now + ANSWER_MS };
      return state.phase === "ANSWERING" ? respond(state, action.now, null) : state;
    case "ANSWER":
      if (state.phase !== "ANSWERING" || state.question?.id !== action.questionId || !state.question.options.includes(action.word) || state.deadline === null || state.answerStartedAt === null || action.now < state.answerStartedAt) return state;
      return respond(state, action.now, action.now >= state.deadline ? null : action.word);
    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK" || state.question?.id !== action.questionId) return state;
      if (state.question.index + 1 === countQuestionCount(state.mode)) return { ...state, phase: "COMPLETE", finishedAt: action.now };
      if (action.question.index !== state.question.index + 1) return state;
      return { ...state, phase: "SHOWING", question: action.question, deadline: action.now + SHOW_MS, answerStartedAt: null };
    case "SHOW_RESULT": return state.phase === "COMPLETE" ? { ...state, phase: "RESULT" } : state;
  }
}
export function createCountResult({ mode, trials, durationMs }: { mode: GameMode; trials: CountTrial[]; durationMs: number }) {
  const detail = { version: 2, timeoutCount: trials.filter((t) => t.timedOut).length,
    byDifference: { close: summarizeAccuracy(trials.filter((t) => t.difference <= 2)), medium: summarizeAccuracy(trials.filter((t) => t.difference >= 3 && t.difference <= 4)), wide: summarizeAccuracy(trials.filter((t) => t.difference >= 5)) },
    byHalf: [summarizeAccuracy(trials.filter((t) => t.index < countQuestionCount(mode) / 2)), summarizeAccuracy(trials.filter((t) => t.index >= countQuestionCount(mode) / 2))] };
  return { gameSlug: "count-compare", mode, durationMs, ...summarizeTrials(trials), detail } satisfies GameResult<typeof detail>;
}
