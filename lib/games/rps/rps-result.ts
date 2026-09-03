import type {
  RpsAccuracyStat,
  RpsGameResult,
  RpsMode,
  RpsResponse,
  RpsRound,
} from "@/lib/games/rps/rps-types";

function summarize(responses: RpsResponse[]): RpsAccuracyStat {
  const correct = responses.filter(({ isCorrect }) => isCorrect).length;

  return {
    total: responses.length,
    correct,
    accuracy: responses.length === 0 ? null : Math.round((correct / responses.length) * 1000) / 10,
  };
}

/** 잘못 누른 응답은 반응 속도 평균에서 제외한다. */
function averageReactionTime(responses: RpsResponse[]) {
  const correctResponses = responses.filter(({ isCorrect }) => isCorrect);
  if (correctResponses.length === 0) return null;

  const total = correctResponses.reduce((sum, { reactionTimeMs }) => sum + reactionTimeMs, 0);
  return Math.round(total / correctResponses.length);
}

function bestStreak(responses: RpsResponse[]) {
  let best = 0;
  let current = 0;

  for (const { isCorrect } of responses) {
    current = isCorrect ? current + 1 : 0;
    best = Math.max(best, current);
  }

  return best;
}

export function createRpsResult({
  mode,
  rounds,
  responses,
  durationMs,
}: {
  mode: RpsMode;
  rounds: readonly RpsRound[];
  responses: RpsResponse[];
  durationMs: number;
}): RpsGameResult {
  const summary = summarize(responses);

  return {
    gameSlug: "rps",
    mode,
    selectedRound: rounds.length === 1 ? rounds[0] : null,
    durationMs,
    totalCount: summary.total,
    correctCount: summary.correct,
    accuracy: summary.accuracy,
    averageReactionTimeMs: averageReactionTime(responses),
    bestStreak: bestStreak(responses),
    detail: {
      byPerspective: {
        ME: summarize(responses.filter(({ perspective }) => perspective === "ME")),
        OPPONENT: summarize(responses.filter(({ perspective }) => perspective === "OPPONENT")),
      },
      byRound: rounds.map((round) => ({
        round,
        ...summarize(responses.filter((response) => response.round === round)),
      })),
    },
  };
}
