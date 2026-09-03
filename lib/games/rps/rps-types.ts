import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameResult } from "@/lib/games/shared/game-types";

/**
 * 가위바위보 게임의 규칙·문항·결과 계약.
 * 기획: docs/AI-역량검사/게임기획/가위바위보.md
 */

export type Hand = "SCISSORS" | "ROCK" | "PAPER";

/** 사용자가 선택하는 주체. 어느 관점이든 최종 결과는 "내 손이 이기는 것"이어야 한다. */
export type Perspective = "ME" | "OPPONENT";

export type RpsRound = 1 | 2 | 3;

export type RpsQuestion = {
  id: string;
  round: RpsRound;
  perspective: Perspective;
  /** `ME`면 상대가 낸 손, `OPPONENT`면 내가 낸 손 */
  givenHand: Hand;
  /** 문항이 화면에 공개된 시각(`performance.now()` 기준) */
  startedAt: number;
};

/** 라운드 시간 안에 사용자가 답한 문항만 응답으로 기록한다. */
export type RpsResponse = {
  questionId: string;
  round: RpsRound;
  perspective: Perspective;
  selectedHand: Hand;
  correctHand: Hand;
  isCorrect: boolean;
  reactionTimeMs: number;
};

export type RpsResultDetail = {
  byPerspective: Record<Perspective, AccuracyStat>;
  byRound: Array<AccuracyStat & { round: RpsRound }>;
};

export type RpsGameResult = GameResult<RpsResultDetail> & {
  gameSlug: "rps";
  /** 연습 모드에서 단일 라운드를 선택했을 때만 값을 남긴다. */
  selectedRound: RpsRound | null;
};
