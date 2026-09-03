import type { GameMode } from "@/lib/games/shared/game-types";

export const MODES: readonly GameMode[] = ["practice", "real"];

export const MODE_LABEL: Record<GameMode, string> = {
  practice: "연습",
  real: "실전",
};

export const MODE_DESCRIPTION: Record<GameMode, string> = {
  practice: "문항마다 정답을 바로 알려줍니다.",
  real: "정답을 알려주지 않고 제한 시간까지 이어서 진행합니다.",
};

export function formatAccuracy(accuracy: number | null) {
  return accuracy === null ? "—" : `${accuracy}%`;
}

export function formatReactionTime(reactionTimeMs: number | null) {
  return reactionTimeMs === null ? "—" : `${(reactionTimeMs / 1000).toFixed(2)}초`;
}

export function formatSeconds(durationMs: number) {
  return `${Math.round(durationMs / 1000)}초`;
}
