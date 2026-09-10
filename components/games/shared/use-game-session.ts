"use client";

import { useEffect, useState } from "react";

import { saveGameSession } from "@/lib/games/shared/game-api";
import { appendGameHistory, type GameRecord } from "@/lib/games/shared/game-local-history";
import type { GameResult } from "@/lib/games/shared/game-types";

export type GameSaveStatus = "saving" | "server" | "local";

const NO_HISTORY: GameRecord[] = [];

type SavedSession = {
  result: GameResult;
  status: Exclude<GameSaveStatus, "saving">;
  history: GameRecord[];
};

const saves = new WeakMap<GameResult, Promise<SavedSession>>();

function saveOnce(result: GameResult): Promise<SavedSession> {
  const existing = saves.get(result);
  if (existing) return existing;
  const clientCompletionId = crypto.randomUUID();
  const pending = saveGameSession(result, clientCompletionId)
    .then((): SavedSession => ({ result, status: "server", history: NO_HISTORY }))
    .catch((): SavedSession => ({ result, status: "local", history: appendGameHistory(result) }));
  saves.set(result, pending);
  return pending;
}

/** Strict Mode나 동일 결과 재렌더링에서도 완료를 한 번만 전송한다. */
export function useGameSession({
  result,
}: {
  result: GameResult | null;
  isLoggedIn: boolean;
}) {
  const [saved, setSaved] = useState<SavedSession | null>(null);

  useEffect(() => {
    if (!result) return;

    let cancelled = false;

    void saveOnce(result).then((value) => { if (!cancelled) setSaved(value); });

    return () => {
      cancelled = true;
    };
  }, [result]);

  // 다시하기로 새 결과가 만들어지면 이전 저장 상태를 보여주지 않는다.
  const current = saved && saved.result === result ? saved : null;

  return {
    saveStatus: current?.status ?? ("saving" as GameSaveStatus),
    localHistory: current?.history ?? NO_HISTORY,
  };
}
