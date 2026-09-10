import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const GRID_SIZE = 6;
export const QUESTION_COUNT = 20;
export const PRACTICE_QUESTION_COUNT = 3;
export function catQuestionCount(mode: GameMode): number {
  return mode === "practice" ? PRACTICE_QUESTION_COUNT : QUESTION_COUNT;
}
export const MEMORY_MS = 1_000;
export const CATS_MS = 2_000;
export const ANSWER_MS = 3_000;
export const COLORS = ["red", "blue"] as const;
export type CatColor = typeof COLORS[number];
export type Confidence = 1 | 2 | 3 | 4;
export const CONFIDENCE_LABELS: Record<Confidence, string> = { 1: "불확실하다", 2: "조금 확실하다", 3: "확실하다", 4: "매우 확실하다" };
export type CatQuestion = { id: string; index: number; mice: number[]; cats: number[]; targets: Record<CatColor, number> };
export type CatTrial = { questionId: string; count: number; color: CatColor; target: number; found: boolean; selected: boolean | null; confidence: Confidence | null; isCorrect: boolean; timedOut: boolean; reactionTimeMs: number | null };
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  return items;
}
export function createCatQuestion(index: number, mode: GameMode = "real"): CatQuestion {
  const cells = Array.from({ length: GRID_SIZE ** 2 }, (_, i) => i);
  const count = 4 + Math.round(14 * Math.pow(Math.min(index, catQuestionCount(mode) - 1) / (catQuestionCount(mode) - 1), 1.3));
  const mice = shuffle([...cells]).slice(0, count);
  const targets = {} as Record<CatColor, number>;
  for (const color of COLORS) {
    const found = Math.random() < 0.5;
    targets[color] = shuffle(cells.filter((cell) => mice.includes(cell) === found && !Object.values(targets).includes(cell)))[0];
  }
  const cats = shuffle([...Object.values(targets), ...shuffle(cells.filter((cell) => !Object.values(targets).includes(cell))).slice(0, count - 2)]);
  return { id: crypto.randomUUID(), index, mice, cats, targets };
}
export type CatState = {
  phase: "INTRO" | "READY" | "MICE" | "CATS" | "ANSWERING" | "FEEDBACK" | "COMPLETE" | "RESULT";
  mode: GameMode; question: CatQuestion | null; color: CatColor; deadline: number | null;
  answerStartedAt: number | null; trials: CatTrial[]; startedAt: number | null; finishedAt: number | null;
};
export type CatAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" }
  | { type: "START_ROUND"; question: CatQuestion; now: number }
  | { type: "TICK"; questionId: string; phase: CatState["phase"]; color: CatColor; now: number }
  | { type: "ANSWER"; questionId: string; color: CatColor; selected: boolean; confidence: Confidence; now: number }
  | { type: "CONTINUE"; questionId: string; color: CatColor; question: CatQuestion; now: number }
  | { type: "SHOW_RESULT" };
export function createInitialCatState(): CatState {
  return { phase: "INTRO", mode: "practice", question: null, color: "red", deadline: null, answerStartedAt: null, trials: [], startedAt: null, finishedAt: null };
}
function respond(state: CatState, now: number, selected: boolean | null, confidence: Confidence | null): CatState {
  const q = state.question!;
  const found = q.mice.includes(q.targets[state.color]);
  const trial: CatTrial = { questionId: q.id, count: q.mice.length, color: state.color, target: q.targets[state.color], found, selected, confidence,
    isCorrect: selected === found, timedOut: selected === null, reactionTimeMs: selected === null ? null : Math.round(Math.max(0, now - state.answerStartedAt!)) };
  return { ...state, phase: "FEEDBACK", deadline: null, trials: [...state.trials, trial] };
}
export function catChaseReducer(state: CatState, action: CatAction): CatState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "RESET": return { ...createInitialCatState(), mode: state.mode };
    case "START_ROUND": return state.phase === "READY" && action.question.index === 0 ? { ...state, phase: "MICE", question: action.question, deadline: action.now + MEMORY_MS, startedAt: action.now } : state;
    case "TICK": {
      if (state.question?.id !== action.questionId || state.phase !== action.phase || state.color !== action.color || state.deadline === null || action.now < state.deadline) return state;
      if (state.phase === "MICE") return { ...state, phase: "CATS", deadline: action.now + CATS_MS };
      if (state.phase === "CATS") return { ...state, phase: "ANSWERING", deadline: action.now + ANSWER_MS, answerStartedAt: action.now };
      if (state.phase === "ANSWERING") return respond(state, action.now, null, null);
      return state;
    }
    case "ANSWER":
      if (state.phase !== "ANSWERING" || state.question?.id !== action.questionId || state.color !== action.color || ![1, 2, 3, 4].includes(action.confidence) || state.deadline === null || state.answerStartedAt === null || action.now < state.answerStartedAt) return state;
      return action.now >= state.deadline ? respond(state, action.now, null, null) : respond(state, action.now, action.selected, action.confidence);
    case "CONTINUE": {
      if (state.phase !== "FEEDBACK" || state.question?.id !== action.questionId || state.color !== action.color) return state;
      if (state.color === "red") return { ...state, phase: "ANSWERING", color: "blue", deadline: action.now + ANSWER_MS, answerStartedAt: action.now };
      if (state.question.index + 1 === catQuestionCount(state.mode)) return { ...state, phase: "COMPLETE", deadline: null, finishedAt: action.now };
      if (action.question.index !== state.question.index + 1) return state;
      return { ...state, phase: "MICE", color: "red", question: action.question, answerStartedAt: null, deadline: action.now + MEMORY_MS };
    }
    case "SHOW_RESULT": return state.phase === "COMPLETE" ? { ...state, phase: "RESULT" } : state;
  }
}
export function createCatResult({ mode, trials, durationMs }: { mode: GameMode; trials: CatTrial[]; durationMs: number }) {
  const confident = summarizeAccuracy(trials.filter((trial) => trial.confidence !== null && trial.confidence >= 3));
  const uncertain = summarizeAccuracy(trials.filter((trial) => trial.confidence !== null && trial.confidence <= 2));
  const detail = { version: 2, timeoutCount: trials.filter((trial) => trial.timedOut).length,
    byColor: COLORS.map((color) => ({ color, ...summarizeAccuracy(trials.filter((trial) => trial.color === color)) })),
    confident, uncertain, confidenceAccuracyGap: confident.total >= 2 && uncertain.total >= 2 ? Math.round((confident.accuracy! - uncertain.accuracy!) * 10) / 10 : null };
  return { gameSlug: "cat-chase", mode, durationMs, ...summarizeTrials(trials), detail } satisfies GameResult<typeof detail>;
}
