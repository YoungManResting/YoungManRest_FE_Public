import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const QUESTION_COUNT = 100;
export const PRACTICE_QUESTION_COUNT = 10;
export function potionQuestionCount(mode: GameMode): number {
  return mode === "practice" ? PRACTICE_QUESTION_COUNT : QUESTION_COUNT;
}
export const ANSWER_MS = 3_000;
export const COLORS = ["blue", "red"] as const;
export type PotionColor = typeof COLORS[number];
export const COLOR_LABELS: Record<PotionColor, string> = { blue: "파란약", red: "빨간약" };
export const HERB_LABELS = ["고사리 모양 약초", "넓은 잎 약초", "둥근 잎 약초", "가는 잎 약초"] as const;
// 공개되지 않은 공식 내부 수치가 아닌, 반복 학습과 예외·반전을 위한 연습용 모델.
export const LEARNING_MODEL = { probabilities: [0.75, 0.8, 0.85], reversalCount: 3, reversalStart: 56, reversalRange: 14 } as const;
export type PotionRule = { mask: number; dominant: PotionColor; probability: number; flipAt: number | null };
export type PotionQuestion = { index: number; mask: number; herbOrder: number[]; dominant: PotionColor; outcome: PotionColor; firstSeen: boolean; reversed: boolean };
export type PotionSetup = { rules: PotionRule[]; questions: PotionQuestion[] };
export type PotionTrial = { index: number; mask: number; selected: PotionColor | null; actualOutcome: PotionColor | null; dominant: PotionColor; isCorrect: boolean; optimalChoice: boolean; timedOut: boolean; reversed: boolean; reactionTimeMs: number | null };
type Random = () => number;
function shuffle<T>(items: T[], random: Random) {
  for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
  return items;
}
function opposite(color: PotionColor): PotionColor { return color === "blue" ? "red" : "blue"; }
export function createPotionSetup(random: Random = Math.random, mode: GameMode = "real"): PotionSetup {
  const questionCount = potionQuestionCount(mode);
  const masks = Array.from({ length: 14 }, (_, i) => i + 1);
  const colors = shuffle(masks.map((_, i): PotionColor => i < 7 ? "blue" : "red"), random);
  const reversals = shuffle([...masks], random).slice(0, mode === "real" ? LEARNING_MODEL.reversalCount : 0);
  const rules = masks.map((mask, i): PotionRule => ({ mask, dominant: colors[i], probability: LEARNING_MODEL.probabilities[Math.floor(random() * LEARNING_MODEL.probabilities.length)], flipAt: reversals.includes(mask) ? LEARNING_MODEL.reversalStart + Math.floor(random() * LEARNING_MODEL.reversalRange) : null }));
  const order: number[] = [];
  // 짧은 연습에서도 같은 조합의 결과를 다시 관찰할 수 있도록 표본을 줄인다.
  // 조합 선택과 결과 확률은 공식 출제표가 아닌 위의 별도 학습 모델이다.
  const sampledMasks = mode === "practice" ? shuffle([...masks], random).slice(0, 3) : masks;
  while (order.length < questionCount) order.push(...shuffle([...sampledMasks], random));
  const seen = new Set<number>();
  const questions = order.slice(0, questionCount).map((mask, index): PotionQuestion => {
    const rule = rules[mask - 1];
    const reversed = rule.flipAt !== null && index >= rule.flipAt;
    const dominant = reversed ? opposite(rule.dominant) : rule.dominant;
    const question = { index, mask, herbOrder: shuffle([0, 1, 2, 3], random), dominant, outcome: random() < rule.probability ? dominant : opposite(dominant), firstSeen: !seen.has(mask), reversed };
    seen.add(mask);
    return question;
  });
  return { rules, questions };
}
export type PotionState = { phase: "INTRO" | "READY" | "ANSWERING" | "FEEDBACK" | "COMPLETE" | "RESULT"; mode: GameMode; setup: PotionSetup | null; runId: string | null; index: number; deadline: number | null; answerStartedAt: number | null; trials: PotionTrial[]; startedAt: number | null; finishedAt: number | null };
export type PotionAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" } | { type: "SHOW_RESULT" }
  | { type: "START_ROUND"; setup: PotionSetup; runId: string; now: number }
  | { type: "ANSWER"; runId: string; index: number; color: PotionColor; now: number }
  | { type: "TICK"; runId: string; index: number; now: number }
  | { type: "NEXT_QUESTION"; runId: string; index: number; now: number };
export function createInitialPotionState(): PotionState {
  return { phase: "INTRO", mode: "practice", setup: null, runId: null, index: 0, deadline: null, answerStartedAt: null, trials: [], startedAt: null, finishedAt: null };
}
function respond(state: PotionState, now: number, selected: PotionColor | null): PotionState {
  const q = state.setup!.questions[state.index];
  const trial: PotionTrial = { index: q.index, mask: q.mask, selected, actualOutcome: selected === null ? null : q.outcome, dominant: q.dominant, isCorrect: selected === q.outcome, optimalChoice: selected === q.dominant, timedOut: selected === null, reversed: q.reversed, reactionTimeMs: selected === null ? null : Math.round(now - state.answerStartedAt!) };
  return { ...state, phase: "FEEDBACK", deadline: null, trials: [...state.trials, trial] };
}
export function potionReducer(state: PotionState, action: PotionAction): PotionState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "RESET": return { ...createInitialPotionState(), mode: state.mode };
    case "START_ROUND": return state.phase === "READY" && action.setup.questions.length === potionQuestionCount(state.mode) ? { ...state, phase: "ANSWERING", setup: action.setup, runId: action.runId, deadline: action.now + ANSWER_MS, answerStartedAt: action.now, startedAt: action.now } : state;
    case "ANSWER":
      if (state.phase !== "ANSWERING" || state.runId !== action.runId || state.index !== action.index || state.deadline === null || state.answerStartedAt === null || action.now < state.answerStartedAt || !COLORS.includes(action.color)) return state;
      return respond(state, action.now, action.now >= state.deadline ? null : action.color);
    case "TICK":
      return state.phase === "ANSWERING" && state.runId === action.runId && state.index === action.index && state.deadline !== null && action.now >= state.deadline ? respond(state, action.now, null) : state;
    case "NEXT_QUESTION":
      if (state.phase !== "FEEDBACK" || state.runId !== action.runId || state.index !== action.index) return state;
      if (state.index + 1 === potionQuestionCount(state.mode)) return { ...state, phase: "COMPLETE", finishedAt: action.now };
      return { ...state, phase: "ANSWERING", index: state.index + 1, deadline: action.now + ANSWER_MS, answerStartedAt: action.now };
    case "SHOW_RESULT": return state.phase === "COMPLETE" ? { ...state, phase: "RESULT" } : state;
  }
}
export function createPotionResult({ mode, trials, durationMs }: { mode: GameMode; trials: PotionTrial[]; durationMs: number }) {
  const halfway = potionQuestionCount(mode) / 2;
  const optimalTrials = trials.map((t) => ({ ...t, isCorrect: t.optimalChoice }));
  const observed = new Set<number>();
  const first: PotionTrial[] = [];
  const repeated: PotionTrial[] = [];
  for (const trial of trials) {
    (observed.has(trial.mask) ? repeated : first).push(trial);
    if (trial.actualOutcome !== null) observed.add(trial.mask);
  }
  const detail = { version: 2, answeredCount: trials.filter((t) => !t.timedOut).length, timeoutCount: trials.filter((t) => t.timedOut).length, optimal: summarizeAccuracy(optimalTrials),
    byHalf: [summarizeAccuracy(trials.filter((t) => t.index < halfway)), summarizeAccuracy(trials.filter((t) => t.index >= halfway))],
    byExposure: { first: summarizeAccuracy(first), repeated: summarizeAccuracy(repeated) },
    byCombination: Array.from({ length: 14 }, (_, i) => ({ mask: i + 1, ...summarizeAccuracy(optimalTrials.filter((t) => t.mask === i + 1)) })),
    reversalAdaptation: Array.from(new Set(trials.filter((t) => t.reversed).map((t) => t.mask))).map((mask) => {
      const responses = trials.filter((t) => t.mask === mask && t.reversed && !t.timedOut);
      const firstOptimal = responses.findIndex((t) => t.optimalChoice);
      return { mask, validExposures: responses.length, exposuresToFirstOptimal: firstOptimal < 0 ? null : firstOptimal + 1 };
    }) };
  return { gameSlug: "potion", mode, durationMs, ...summarizeTrials(trials), detail } satisfies GameResult<typeof detail>;
}
