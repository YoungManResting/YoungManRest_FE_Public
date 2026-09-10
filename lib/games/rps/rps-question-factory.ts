import type { Hand, Perspective, RpsQuestion, RpsRound } from "@/lib/games/rps/rps-types";

export const HANDS: readonly Hand[] = ["SCISSORS", "ROCK", "PAPER"];

/** `winningHand[x]`는 `x`를 이기는 손이다. */
const winningHand: Record<Hand, Hand> = {
  SCISSORS: "ROCK",
  ROCK: "PAPER",
  PAPER: "SCISSORS",
};

/** `losingHand[x]`는 `x`에게 지는 손이다. */
const losingHand: Record<Hand, Hand> = {
  SCISSORS: "PAPER",
  ROCK: "SCISSORS",
  PAPER: "ROCK",
};

/**
 * `ME`에서는 주어진 상대 손을 이기는 손을, `OPPONENT`에서는 주어진 내 손에게
 * 지는 손을 반환한다. 두 경우 모두 `내 손 > 상대 손`이 된다.
 */
export function getCorrectHand({
  perspective,
  givenHand,
}: Pick<RpsQuestion, "perspective" | "givenHand">): Hand {
  return perspective === "ME" ? winningHand[givenHand] : losingHand[givenHand];
}

function pickPerspective(round: RpsRound, practiced: readonly Perspective[]): Perspective {
  if (round === 1) return "ME";
  if (round === 2) return "OPPONENT";
  if (practiced.length && !practiced.includes("ME")) return "ME";
  if (practiced.length && !practiced.includes("OPPONENT")) return "OPPONENT";
  return Math.random() < 0.5 ? "ME" : "OPPONENT";
}

export function createRpsQuestion(
  round: RpsRound,
  startedAt: number,
  practiced: readonly Perspective[] = [],
): RpsQuestion {
  return {
    id: crypto.randomUUID(),
    round,
    perspective: pickPerspective(round, practiced),
    givenHand: HANDS[Math.floor(Math.random() * HANDS.length)],
    startedAt,
  };
}
