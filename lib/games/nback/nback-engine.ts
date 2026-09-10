import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const STIMULUS_MS = 3_000;
export const TRIAL_COUNTS = { 1: 23, 2: 24 };
export const PRACTICE_TRIAL_COUNT = 5;
export const PRACTICE_FEEDBACK_MS = 10_000;
export function nbackTrialCount(mode: GameMode, round: NbackRound): number {
  return mode === "practice" ? PRACTICE_TRIAL_COUNT : TRIAL_COUNTS[round];
}
export const PRIME_COUNTS = { 1: 2, 2: 3 };
export type NbackRound = 1 | 2;
export const SHAPES = ["CIRCLE", "DIAMOND", "BLOCKS"] as const;
export type ShapeKind = (typeof SHAPES)[number];
export type NbackAnswer = "left" | "right" | "space";
export const ANSWER_LABEL = { left: "같음 (2번째 전)", right: "같음 (3번째 전)", space: "다름" };
export const KEY_TO_ANSWER: Record<string, NbackAnswer | undefined> = { ArrowLeft: "left", ArrowRight: "right", " ": "space" };
export type NbackTrial = { index: number; round: NbackRound; expected: NbackAnswer; selected: NbackAnswer | null; isCorrect: boolean; reactionTimeMs: number | null };
export function expectedAnswer(sequence: readonly ShapeKind[], index: number, round: NbackRound): NbackAnswer | null {
  if (index < PRIME_COUNTS[round]) return null;
  if (sequence[index] === sequence[index - 2]) return "left";
  if (round === 2 && sequence[index] === sequence[index - 3]) return "right";
  return "space";
}
function fillSequence(sequence: ShapeKind[], round: NbackRound, total: number): ShapeKind[] {
  while (sequence.length < total) {
    const index = sequence.length;
    const candidates = SHAPES.filter((shape) => !(round === 2 && index >= 3 && shape === sequence[index - 2] && shape === sequence[index - 3]));
    sequence.push(candidates[Math.floor(Math.random() * candidates.length)]);
  }
  return sequence;
}

function sequencePenalty(sequence: ShapeKind[], round: NbackRound): number {
  const answers = sequence.slice(PRIME_COUNTS[round]).map((_, i) => expectedAnswer(sequence, i + PRIME_COUNTS[round], round)!);
  let penalty = 0;
  // Broad bands preserve variation instead of imposing equal counts each round.
  for (const shape of SHAPES) {
    const count = sequence.filter((value) => value === shape).length;
    penalty += Math.max(0, sequence.length * 0.2 - count) + Math.max(0, count - sequence.length * 0.5);
  }
  for (const answer of round === 1 ? ["left", "space"] : ["left", "right", "space"]) {
    const count = answers.filter((value) => value === answer).length;
    penalty += Math.max(0, answers.length * (round === 1 ? 0.2 : 0.15) - count);
    penalty += Math.max(0, count - answers.length * (round === 1 ? 0.65 : 0.5));
  }
  // Penalize long runs and cycles, but keep short repetitions possible.
  for (const period of [1, 2, 3]) {
    let repeated = 0;
    for (let i = period; i < sequence.length; i++) {
      repeated = sequence[i] === sequence[i - period] ? repeated + 1 : 0;
      if (repeated >= (period === 1 ? 3 : period * 2)) penalty += 2;
    }
  }
  let answerRun = 1;
  for (let i = 1; i < answers.length; i++) {
    answerRun = answers[i] === answers[i - 1] ? answerRun + 1 : 1;
    if (answerRun > 4) penalty += 0.5;
  }
  return penalty;
}

export function createNbackSequence(round: NbackRound, mode: GameMode = "real"): ShapeKind[] {
  const total = PRIME_COUNTS[round] + nbackTrialCount(mode, round);
  let selected: ShapeKind[] | null = null;
  let totalWeight = 0;
  // Bounded weighted sampling favors variety without always picking the most balanced round.
  for (let attempt = 0; attempt < 64; attempt++) {
    const sequence = fillSequence([], round, total);
    if (new Set(sequence).size !== SHAPES.length) continue;
    if (mode === "practice") {
      const answers = sequence.slice(PRIME_COUNTS[round]).map((_, i) => expectedAnswer(sequence, i + PRIME_COUNTS[round], round));
      if (new Set(answers).size !== (round === 1 ? 2 : 3)) continue;
    }
    const weight = Math.exp(-sequencePenalty(sequence, round));
    totalWeight += weight;
    if (selected === null || Math.random() * totalWeight < weight) selected = sequence;
  }
  if (selected) return selected;

  // Even degenerate random input must terminate with all shapes and practice answers.
  // A B A C B C includes both round-1 answers and space/right/left in round 2.
  const shapes = [...SHAPES];
  for (let i = shapes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shapes[i], shapes[j]] = [shapes[j], shapes[i]];
  }
  return fillSequence([shapes[0], shapes[1], shapes[0], shapes[2], shapes[1], shapes[2]], round, total);
}
export type NbackState = {
  phase: "INTRO" | "READY" | "PRIME" | "ANSWERING" | "ANSWERED" | "FEEDBACK" | "ROUND_END" | "RESULT";
  mode: GameMode; round: NbackRound; sequence: ShapeKind[]; index: number; runId: string | null;
  stimulusStartedAt: number | null; deadline: number | null; trials: NbackTrial[];
  startedAt: number | null; finishedAt: number | null;
};
export type NbackAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" }
  | { type: "START_ROUND"; sequence: ShapeKind[]; runId: string; now: number }
  | { type: "ANSWER"; runId: string; index: number; answer: NbackAnswer; now: number }
  | { type: "TICK"; runId: string; index: number; now: number }
  | { type: "CLOSE_FEEDBACK"; runId: string; index: number; now: number }
  | { type: "NEXT_ROUND"; now: number };
export function createInitialNbackState(): NbackState {
  return { phase: "INTRO", mode: "practice", round: 1, sequence: [], index: 0, runId: null, stimulusStartedAt: null, deadline: null, trials: [], startedAt: null, finishedAt: null };
}
function record(state: NbackState, selected: NbackAnswer | null, now: number): NbackState {
  const expected = expectedAnswer(state.sequence, state.index, state.round)!;
  return { ...state, phase: state.mode === "practice" ? "FEEDBACK" : "ANSWERED", deadline: state.mode === "practice" ? now + PRACTICE_FEEDBACK_MS : state.deadline, trials: [...state.trials, { index: state.index, round: state.round, expected, selected, isCorrect: expected === selected,
    reactionTimeMs: selected === null ? null : Math.max(0, Math.round(now - state.stimulusStartedAt!)) }] };
}
function advance(state: NbackState, now: number): NbackState {
  const index = state.index + 1;
  if (index >= state.sequence.length) return { ...state, phase: "ROUND_END", deadline: null, stimulusStartedAt: null };
  return { ...state, phase: index < PRIME_COUNTS[state.round] ? "PRIME" : "ANSWERING", index, stimulusStartedAt: now, deadline: now + STIMULUS_MS };
}
export function nbackReducer(state: NbackState, action: NbackAction): NbackState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY", round: state.mode === "practice" ? 2 : state.round } : state;
    case "START_ROUND":
      if (state.phase !== "READY" || action.sequence.length !== PRIME_COUNTS[state.round] + nbackTrialCount(state.mode, state.round) || !action.sequence.every((shape) => SHAPES.includes(shape))) return state;
      return { ...state, phase: "PRIME", sequence: action.sequence, runId: action.runId, index: 0, stimulusStartedAt: action.now, deadline: action.now + STIMULUS_MS, startedAt: state.startedAt ?? action.now };
    case "ANSWER":
      if (state.phase !== "ANSWERING" || state.runId !== action.runId || state.index !== action.index || state.stimulusStartedAt === null || action.now < state.stimulusStartedAt || !["left", "right", "space"].includes(action.answer) || (state.round === 1 && action.answer === "right")) return state;
      return record(state, state.deadline !== null && action.now >= state.deadline ? null : action.answer, action.now);
    case "TICK": {
      if (state.runId !== action.runId || state.index !== action.index || state.deadline === null || action.now < state.deadline) return state;
      const evaluated = state.phase === "ANSWERING" ? record(state, null, action.now) : state;
      if (state.phase === "ANSWERING" && state.mode === "practice") return evaluated;
      return advance(evaluated, action.now);
    }
    case "CLOSE_FEEDBACK":
      return state.phase === "FEEDBACK" && state.runId === action.runId && state.index === action.index ? advance(state, action.now) : state;
    case "NEXT_ROUND":
      if (state.phase !== "ROUND_END") return state;
      return state.round === 1 ? { ...state, phase: "READY", round: 2, sequence: [], runId: null } : { ...state, phase: "RESULT", finishedAt: action.now };
    case "RESET": return { ...createInitialNbackState(), mode: state.mode };
  }
}
export function createNbackResult({ mode, trials, durationMs }: { mode: GameMode; trials: NbackTrial[]; durationMs: number }) {
  return { gameSlug: "nback", mode, durationMs, ...summarizeTrials(trials), detail: {
    version: 2, timeoutCount: trials.filter((trial) => trial.selected === null).length,
    byRound: ([1, 2] as const).map((round) => ({ round, ...summarizeAccuracy(trials.filter((trial) => trial.round === round)) })),
    byAnswer: (["space", "left", "right"] as const).map((answer) => ({ answer, ...summarizeAccuracy(trials.filter((trial) => trial.expected === answer)) })),
  } } satisfies GameResult;
}
