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

function pickPerspective(round: RpsRound): Perspective {
  if (round === 1) return "ME";
  if (round === 2) return "OPPONENT";
  return Math.random() < 0.5 ? "ME" : "OPPONENT";
}

/** 같은 손이 연달아 제시되면 문항이 반복처럼 보이므로 직전 손은 제외한다. */
function pickGivenHand(previousHand: Hand | null): Hand {
  const candidates = previousHand ? HANDS.filter((hand) => hand !== previousHand) : HANDS;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function createRpsQuestion(
  round: RpsRound,
  previousQuestion: RpsQuestion | null,
  startedAt: number,
): RpsQuestion {
  return {
    id: crypto.randomUUID(),
    round,
    perspective: pickPerspective(round),
    givenHand: pickGivenHand(previousQuestion?.givenHand ?? null),
    startedAt,
  };
}
