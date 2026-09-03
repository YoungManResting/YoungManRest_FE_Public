import type { RpsGameResult } from "@/lib/games/rps/rps-types";

/** 비로그인 사용자의 기록은 서버로 보내지 않고 이 브라우저에만 남긴다. */
const STORAGE_KEY = "rested:games:rps:history";
const MAX_RECORDS = 20;

export type RpsLocalRecord = RpsGameResult & { completedAt: string };

export function readRpsLocalHistory(): RpsLocalRecord[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as RpsLocalRecord[]) : [];
  } catch {
    return [];
  }
}

export function appendRpsLocalHistory(result: RpsGameResult): RpsLocalRecord[] {
  const records = [
    { ...result, completedAt: new Date().toISOString() },
    ...readRpsLocalHistory(),
  ].slice(0, MAX_RECORDS);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // 저장 공간이 없거나 접근이 차단된 경우에는 기록을 남기지 않는다.
  }

  return records;
}
