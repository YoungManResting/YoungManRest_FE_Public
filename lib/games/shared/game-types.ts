/**
 * 모든 AI 역량검사 게임이 공유하는 결과 계약.
 * 게임별 분석 값은 `detail`에만 둔다.
 * 기획: docs/AI-역량검사/공통구조.md
 */

export type GameMode = "practice" | "real";

export type GameResult<Detail = Record<string, unknown>> = {
  gameSlug: string;
  mode: GameMode;
  durationMs: number;
  totalCount: number;
  correctCount: number;
  accuracy: number | null;
  averageReactionTimeMs: number | null;
  bestStreak: number;
  detail: Detail;
};
