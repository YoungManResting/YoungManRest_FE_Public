import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode, GameResult } from "@/lib/games/shared/game-types";

export const ROUND_DURATION_MS = 180_000;
export const CLICK_LIMIT = 20;
export const STEP_LIMIT = 8;
export const OPERATIONS = ["LEFT", "RIGHT", "HORIZONTAL", "VERTICAL"] as const;
export type Operation = (typeof OPERATIONS)[number];
export const OPERATION_LABELS: Record<Operation, string> = {
  LEFT: "왼쪽 45° 회전", RIGHT: "오른쪽 45° 회전", HORIZONTAL: "좌우반전", VERTICAL: "상하반전",
};
// R(turns * 45°) · mirrorX. 반전은 화면 축 기준으로 현재 변환의 왼쪽에 합성한다.
export type Orientation = { turns: number; mirrored: boolean };
export type SymbolShape = { kind: "letter"; letter: string } | { kind: "tiles"; cells: number[] };
export type RotationQuestion = { id: string; shape: SymbolShape; before: Orientation; target: Orientation; startedAt: number };
const wrap = (turns: number) => ((turns % 8) + 8) % 8;
export function applyOperation(value: Orientation, operation: Operation): Orientation {
  switch (operation) {
    case "LEFT": return { ...value, turns: wrap(value.turns - 1) };
    case "RIGHT": return { ...value, turns: wrap(value.turns + 1) };
    case "HORIZONTAL": return { turns: wrap(-value.turns), mirrored: !value.mirrored };
    case "VERTICAL": return { turns: wrap(4 - value.turns), mirrored: !value.mirrored };
  }
}
export function applySequence(before: Orientation, steps: readonly Operation[]): Orientation {
  return steps.reduce(applyOperation, before);
}
export function orientationsMatch(a: Orientation, b: Orientation): boolean {
  return wrap(a.turns) === wrap(b.turns) && a.mirrored === b.mirrored;
}
export function shortestSolution(question: RotationQuestion): Operation[] {
  const queue: Array<{ value: Orientation; steps: Operation[] }> = [{ value: question.before, steps: [] }];
  const seen = new Set<string>();
  for (let index = 0; index < queue.length; index += 1) {
    const { value, steps } = queue[index];
    if (orientationsMatch(value, question.target)) return steps;
    const key = `${value.turns}:${value.mirrored}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const operation of OPERATIONS) queue.push({ value: applyOperation(value, operation), steps: [...steps, operation] });
  }
  return [];
}
const TILE_PATTERNS = [
  [0, 1, 4, 6, 7, 9, 12, 14], [0, 2, 3, 5, 8, 9, 11, 14],
  [1, 3, 4, 5, 7, 10, 12, 15], [0, 1, 3, 6, 8, 10, 13, 15],
];
export function createRotationQuestion(round: number, startedAt: number, index = 0): RotationQuestion {
  // 첫 문항은 첨부 화면의 R 배치. 이후에는 시작 방향까지 바뀐다.
  const before = index === 0 ? { turns: 6, mirrored: false } : { turns: Math.floor(Math.random() * 8), mirrored: Math.random() < 0.5 };
  let target = index === 0 ? { turns: 0, mirrored: true } : { turns: Math.floor(Math.random() * 8), mirrored: Math.random() < 0.5 };
  if (orientationsMatch(before, target)) target = applyOperation(target, "RIGHT");
  return {
    id: crypto.randomUUID(), startedAt, before, target,
    shape: round === 1 ? { kind: "letter", letter: index === 0 ? "R" : "RFGJ"[Math.floor(Math.random() * 4)] }
      : { kind: "tiles", cells: [...TILE_PATTERNS[Math.floor(Math.random() * TILE_PATTERNS.length)]] },
  };
}
export type RotationTrial = {
  questionId: string; round: number; steps: Operation[]; clicks: number; minimumSteps: number;
  isCorrect: boolean; timedOut: boolean; reactionTimeMs: number;
};
export type RotationState = {
  phase: "INTRO" | "READY" | "ANSWERING" | "FEEDBACK" | "ROUND_END" | "RESULT";
  mode: GameMode; round: number; question: RotationQuestion | null; steps: Operation[]; clicks: number;
  trials: RotationTrial[]; roundEndsAt: number | null; pausedRemainingMs: number;
  startedAt: number | null; finishedAt: number | null;
};
export type RotationAction =
  | { type: "SELECT_MODE"; mode: GameMode } | { type: "START" } | { type: "RESET" }
  | { type: "START_ROUND"; question: RotationQuestion; now: number }
  | { type: "OPERATE"; operation: Operation; now: number }
  | { type: "UNDO" | "CLEAR" | "SUBMIT" | "EXPIRE"; now: number }
  | { type: "NEXT_QUESTION"; question: RotationQuestion; now: number }
  | { type: "NEXT_ROUND"; now: number };
export function createInitialRotationState(): RotationState {
  return { phase: "INTRO", mode: "practice", round: 1, question: null, steps: [], clicks: 0, trials: [], roundEndsAt: null, pausedRemainingMs: 0, startedAt: null, finishedAt: null };
}
function recordTrial(state: RotationState, now: number, timedOut: boolean): RotationTrial {
  const question = state.question!;
  return { questionId: question.id, round: state.round, steps: [...state.steps], clicks: state.clicks,
    minimumSteps: shortestSolution(question).length, timedOut,
    isCorrect: !timedOut && state.steps.length > 0 && orientationsMatch(applySequence(question.before, state.steps), question.target),
    reactionTimeMs: Math.round(Math.max(0, now - question.startedAt)) };
}
function expire(state: RotationState): RotationState {
  const now = state.roundEndsAt!;
  return { ...state, phase: "ROUND_END", roundEndsAt: null,
    trials: state.phase === "ANSWERING" && state.question ? [...state.trials, recordTrial(state, now, true)] : state.trials };
}
export function rotationReducer(state: RotationState, action: RotationAction): RotationState {
  if ("now" in action && state.roundEndsAt !== null && action.now >= state.roundEndsAt && (state.phase === "ANSWERING" || state.phase === "FEEDBACK")) return expire(state);
  switch (action.type) {
    case "SELECT_MODE": return state.phase === "INTRO" ? { ...state, mode: action.mode } : state;
    case "START": return state.phase === "INTRO" ? { ...state, phase: "READY" } : state;
    case "START_ROUND": return state.phase === "READY" ? { ...state, phase: "ANSWERING", question: action.question, steps: [], clicks: 0, roundEndsAt: action.now + ROUND_DURATION_MS, startedAt: state.startedAt ?? action.now } : state;
    case "OPERATE":
    case "UNDO":
    case "CLEAR": {
      if (state.phase !== "ANSWERING" || state.clicks >= CLICK_LIMIT) return state;
      if (action.type === "OPERATE" && state.steps.length >= STEP_LIMIT) return state;
      if (action.type !== "OPERATE" && state.steps.length === 0) return state;
      const steps = action.type === "OPERATE" ? [...state.steps, action.operation] : action.type === "UNDO" ? state.steps.slice(0, -1) : [];
      return { ...state, steps, clicks: state.clicks + 1 };
    }
    case "SUBMIT":
      if (state.phase !== "ANSWERING" || !state.question) return state;
      return { ...state, phase: "FEEDBACK", trials: [...state.trials, recordTrial(state, action.now, false)],
        pausedRemainingMs: Math.max(0, (state.roundEndsAt ?? action.now) - action.now),
        roundEndsAt: state.mode === "practice" ? null : state.roundEndsAt };
    case "NEXT_QUESTION": return state.phase === "FEEDBACK" ? { ...state, phase: "ANSWERING", question: action.question, steps: [], clicks: 0,
      roundEndsAt: state.mode === "practice" ? action.now + state.pausedRemainingMs : state.roundEndsAt } : state;
    case "EXPIRE": return state;
    case "NEXT_ROUND": return state.phase === "ROUND_END" ? state.round === 1
      ? { ...state, phase: "READY", round: 2, question: null, steps: [], clicks: 0 }
      : { ...state, phase: "RESULT", question: null, finishedAt: action.now } : state;
    case "RESET": return { ...createInitialRotationState(), mode: state.mode };
  }
}
export function createRotationResult({ mode, trials, durationMs }: { mode: GameMode; trials: RotationTrial[]; durationMs: number }) {
  return {
    gameSlug: "rotation", mode, durationMs, ...summarizeTrials(trials),
    detail: { version: 2, averageClicks: trials.length ? Math.round(trials.reduce((sum, trial) => sum + trial.clicks, 0) / trials.length * 10) / 10 : null,
      timeoutCount: trials.filter((trial) => trial.timedOut).length,
      byRound: [1, 2].map((round) => ({ round, ...summarizeAccuracy(trials.filter((trial) => trial.round === round)) })) },
  } satisfies GameResult;
}
