import { averageReactionTime, summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const ROUNDS = [1, 2] as const;
export type NumberRound = (typeof ROUNDS)[number];
export const ROUND_DURATION_MS = { 1: 60_000, 2: 120_000 };
export const PRACTICE_DURATION_MS = 30_000;
export function numberRoundDuration(mode: GameMode, round: NumberRound): number {
  return mode === "practice" ? PRACTICE_DURATION_MS : ROUND_DURATION_MS[round];
}
export const NUMBERS = Array.from({ length: 9 }, (_, index) => index + 1);
export type NumberBoard = { id: string; round: NumberRound; cells: number[]; target: number; double: number[]; skip: number[]; sequence: number[]; readyMs: number };
export type FailureReason = "early" | "target" | "order" | "skip" | "double";
export const FAILURE_LABEL: Record<FailureReason, string> = { early: "신호가 나오기 전에 눌렀습니다.", target: "활성화된 숫자가 아닙니다.", order: "숫자 순서가 틀렸습니다.", skip: "건너뛰어야 하는 숫자를 눌렀습니다.", double: "두 번 클릭할 숫자를 한 번만 눌렀습니다." };
export type PressTrial = { boardId: string; round: NumberRound; isCorrect: boolean; reactionTimeMs: number | null; completionTimeMs: number | null; reason: FailureReason | null; clicked: number[] };
function shuffle<T>(values: readonly T[]) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}
export function createNumberBoard(round: NumberRound): NumberBoard {
  const special = shuffle(NUMBERS);
  const double = round === 2 ? special.slice(0, 2) : [];
  const skip = round === 2 ? special.slice(2, 3) : [];
  const target = special[0];
  return { id: crypto.randomUUID(), round, cells: round === 1 ? [...NUMBERS] : shuffle(NUMBERS), target, double, skip,
    sequence: round === 1 ? [target] : NUMBERS.flatMap((number) => skip.includes(number) ? [] : double.includes(number) ? [number, number] : [number]),
    readyMs: 1000 + Math.floor(Math.random() * 1000) };
}
export type NumberPressState = {
  phase: "INTRO" | "ROUND_INTRO" | "READY" | "PLAYING" | "FEEDBACK" | "ROUND_END" | "RESULT";
  mode: GameMode; round: NumberRound; board: NumberBoard | null; cursor: number; clicked: number[];
  signalAt: number | null; activeAt: number | null; roundEndsAt: number | null; trials: PressTrial[];
  startedAt: number | null; finishedAt: number | null; pausedRemainingMs: number | null;
};
export type NumberPressAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" }
  | { type: "START_ROUND"; board: NumberBoard; now: number }
  | { type: "SIGNAL"; boardId: string; now: number }
  | { type: "PRESS"; boardId: string; number: number; now: number }
  | { type: "NEXT_BOARD"; boardId: string; board: NumberBoard; now: number }
  | { type: "FINISH_ROUND"; now: number } | { type: "NEXT_ROUND"; now: number };
export function createInitialNumberPressState(): NumberPressState {
  return { phase: "INTRO", mode: "practice", round: 1, board: null, cursor: 0, clicked: [], signalAt: null, activeAt: null, roundEndsAt: null, trials: [], startedAt: null, finishedAt: null, pausedRemainingMs: null };
}
function beginBoard(state: NumberPressState, board: NumberBoard, now: number): NumberPressState {
  return { ...state, phase: "READY", board, cursor: 0, clicked: [], signalAt: now + board.readyMs, activeAt: null };
}
function finishRound(state: NumberPressState): NumberPressState {
  return { ...state, phase: "ROUND_END", board: null, signalAt: null, activeAt: null, roundEndsAt: null };
}
function over(state: NumberPressState, now: number) { return state.roundEndsAt !== null && now >= state.roundEndsAt; }
function evaluate(state: NumberPressState, clicked: number[], reason: FailureReason | null, now: number): NumberPressState {
  const isCorrect = reason === null;
  const elapsed = state.activeAt === null ? null : Math.max(0, Math.round(now - state.activeAt));
  return { ...state, phase: "FEEDBACK", clicked, signalAt: null,
    pausedRemainingMs: state.mode === "practice" ? Math.max(0, state.roundEndsAt! - now) : null,
    roundEndsAt: state.mode === "practice" ? null : state.roundEndsAt, trials: [...state.trials, {
    boardId: state.board!.id, round: state.round, isCorrect, reason, clicked,
    reactionTimeMs: isCorrect && state.round === 1 ? elapsed : null,
    completionTimeMs: isCorrect && state.round === 2 ? elapsed : null,
  }] };
}
export function numberPressReducer(state: NumberPressState, action: NumberPressAction): NumberPressState {
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "ROUND_INTRO" } : state;
    case "START_ROUND": return state.phase === "ROUND_INTRO" && action.board.round === state.round ? beginBoard({ ...state, roundEndsAt: action.now + numberRoundDuration(state.mode, state.round), startedAt: state.startedAt ?? action.now }, action.board, action.now) : state;
    case "SIGNAL":
      if (state.phase !== "READY" || !state.board || state.board.id !== action.boardId || state.signalAt === null || action.now < state.signalAt) return state;
      if (over(state, action.now)) return finishRound(state);
      return { ...state, phase: "PLAYING", signalAt: null, activeAt: action.now };
    case "PRESS": {
      if ((state.phase !== "READY" && state.phase !== "PLAYING") || !state.board || state.board.id !== action.boardId || !NUMBERS.includes(action.number)) return state;
      if (over(state, action.now)) return finishRound(state);
      const clicked = [...state.clicked, action.number];
      if (state.phase === "READY") return evaluate(state, clicked, "early", action.now);
      if (action.number !== state.board.sequence[state.cursor]) {
        const reason = state.round === 1 ? "target" : state.board.skip.includes(action.number) ? "skip" : state.cursor > 0 && state.board.sequence[state.cursor] === state.board.sequence[state.cursor - 1] ? "double" : "order";
        return evaluate(state, clicked, reason, action.now);
      }
      if (state.cursor + 1 === state.board.sequence.length) return evaluate({ ...state, cursor: state.cursor + 1 }, clicked, null, action.now);
      return { ...state, cursor: state.cursor + 1, clicked };
    }
    case "NEXT_BOARD":
      if (state.phase !== "FEEDBACK" || !state.board || state.board.id !== action.boardId || action.board.round !== state.round) return state;
      return over(state, action.now) ? finishRound(state) : beginBoard({ ...state,
        roundEndsAt: state.pausedRemainingMs !== null ? action.now + state.pausedRemainingMs : state.roundEndsAt,
        pausedRemainingMs: null }, action.board, action.now);
    case "FINISH_ROUND": return over(state, action.now) ? finishRound(state) : state;
    case "NEXT_ROUND":
      if (state.phase !== "ROUND_END") return state;
      return state.round === 1 ? { ...state, phase: "ROUND_INTRO", round: 2 } : { ...state, phase: "RESULT", finishedAt: action.now };
    case "RESET": return { ...createInitialNumberPressState(), mode: state.mode };
  }
}
export function createNumberPressResult({ mode, trials, durationMs }: { mode: GameMode; trials: PressTrial[]; durationMs: number }) {
  return { gameSlug: "number-press", mode, durationMs, ...summarizeTrials(trials), detail: {
    version: 2,
    byRound: ROUNDS.map((round) => ({ round, ...summarizeAccuracy(trials.filter((trial) => trial.round === round)) })),
    round2CompletionTimeMs: averageReactionTime(trials.filter((trial) => trial.round === 2).map((trial) => ({ ...trial, reactionTimeMs: trial.completionTimeMs }))),
    earlyCount: trials.filter((trial) => trial.reason === "early").length,
  } } satisfies GameResult;
}
