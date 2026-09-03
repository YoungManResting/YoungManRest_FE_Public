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

/**
 * 결과가 확정되면 한 번만 저장한다. 로그인 사용자는 서버에 저장하고,
 * 비로그인이거나 서버 저장이 실패하면 이 기기 기록으로 남긴다.
 */
export function useGameSession({
  result,
  isLoggedIn,
}: {
  result: GameResult | null;
  isLoggedIn: boolean;
}) {
  const [saved, setSaved] = useState<SavedSession | null>(null);

  useEffect(() => {
    if (!result) return;

    let cancelled = false;

    const save = async () => {
      if (isLoggedIn) {
        try {
          await saveGameSession(result);
          if (!cancelled) setSaved({ result, status: "server", history: NO_HISTORY });
          return;
        } catch {
          // 서버 저장에 실패하면 이 기기 기록으로 남긴다.
        }
      }

      const history = appendGameHistory(result);
      if (!cancelled) setSaved({ result, status: "local", history });
    };

    void save();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, result]);

  // 다시하기로 새 결과가 만들어지면 이전 저장 상태를 보여주지 않는다.
  const current = saved && saved.result === result ? saved : null;

  return {
    saveStatus: current?.status ?? ("saving" as GameSaveStatus),
    localHistory: current?.history ?? NO_HISTORY,
  };
}
