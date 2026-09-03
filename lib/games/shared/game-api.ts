import { csrfHeader, request } from "@/lib/api-client";
import type { GameResult } from "@/lib/games/shared/game-types";

/** 로그인 사용자의 완료 기록을 한 번의 요청으로 저장한다. */
export async function saveGameSession(result: GameResult) {
  return request<void>(`/api/games/${result.gameSlug}/sessions`, {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(result),
  });
}
