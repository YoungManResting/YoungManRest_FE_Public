import { saveClearEvent } from "@/lib/ai-competency/community-api";
import type { GameResult } from "@/lib/games/shared/game-types";

/** 완료 사실만 서버로 전송하고 상세 결과는 보내지 않는다. */
export async function saveGameSession(result: GameResult, clientCompletionId: string) {
  return saveClearEvent(result.gameSlug, result.mode, clientCompletionId);
}
