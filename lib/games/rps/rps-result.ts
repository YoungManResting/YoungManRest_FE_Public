import type { RpsGameResult, RpsResponse, RpsRound } from "@/lib/games/rps/rps-types";
import { summarizeAccuracy, summarizeTrials } from "@/lib/games/shared/game-metrics";
import type { GameMode } from "@/lib/games/shared/game-types";

export function createRpsResult({
  mode,
  rounds,
  responses,
  durationMs,
}: {
  mode: GameMode;
  rounds: readonly RpsRound[];
  responses: RpsResponse[];
  durationMs: number;
}): RpsGameResult {
  return {
    gameSlug: "rps",
    mode,
    selectedRound: rounds.length === 1 ? rounds[0] : null,
    durationMs,
    ...summarizeTrials(responses),
    detail: {
      byPerspective: {
        ME: summarizeAccuracy(responses.filter(({ perspective }) => perspective === "ME")),
        OPPONENT: summarizeAccuracy(
          responses.filter(({ perspective }) => perspective === "OPPONENT"),
        ),
      },
      byRound: rounds.map((round) => ({
        round,
        ...summarizeAccuracy(responses.filter((response) => response.round === round)),
      })),
    },
  };
}
