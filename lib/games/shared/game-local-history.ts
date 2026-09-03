import type { GameResult } from "@/lib/games/shared/game-types";

/** 비로그인 사용자의 기록은 서버로 보내지 않고 이 브라우저에만 남긴다. */
const MAX_RECORDS = 20;

export type GameRecord = GameResult & { completedAt: string };

function storageKey(gameSlug: string) {
  return `rested:games:${gameSlug}:history`;
}

export function readGameHistory(gameSlug: string): GameRecord[] {
  try {
    const stored = window.localStorage.getItem(storageKey(gameSlug));
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as GameRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendGameHistory(result: GameResult): GameRecord[] {
  const records = [
    { ...result, completedAt: new Date().toISOString() },
    ...readGameHistory(result.gameSlug),
  ].slice(0, MAX_RECORDS);

  try {
    window.localStorage.setItem(storageKey(result.gameSlug), JSON.stringify(records));
  } catch {
    // 저장 공간이 없거나 접근이 차단된 경우에는 기록을 남기지 않는다.
  }

  return records;
}
