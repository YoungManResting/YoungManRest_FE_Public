import { Hand as PaperIcon, HandFist as RockIcon, Scissors as ScissorsIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Hand, Perspective, RpsMode, RpsRound } from "@/lib/games/rps/rps-types";

export const HAND_LABEL: Record<Hand, string> = {
  SCISSORS: "가위",
  ROCK: "바위",
  PAPER: "보",
};

export const HAND_ICON: Record<Hand, LucideIcon> = {
  SCISSORS: ScissorsIcon,
  ROCK: RockIcon,
  PAPER: PaperIcon,
};

export const HAND_SHORTCUT: Record<Hand, string> = {
  SCISSORS: "1",
  ROCK: "2",
  PAPER: "3",
};

export const KEY_TO_HAND: Record<string, Hand | undefined> = {
  "1": "SCISSORS",
  "2": "ROCK",
  "3": "PAPER",
  ArrowLeft: "SCISSORS",
  ArrowDown: "ROCK",
  ArrowRight: "PAPER",
};

export const PERSPECTIVE_COPY: Record<
  Perspective,
  { badge: string; givenLabel: string; instruction: string }
> = {
  ME: {
    badge: "나의 관점",
    givenLabel: "상대가 낸 손",
    instruction: "이 손을 이기는 내 손을 고르세요",
  },
  OPPONENT: {
    badge: "상대의 관점",
    givenLabel: "내가 낸 손",
    instruction: "내가 이기도록 상대가 낼 손을 고르세요",
  },
};

export const ROUND_COPY: Record<RpsRound, { title: string; description: string }> = {
  1: { title: "나의 관점", description: "상대가 낸 손을 이기는 내 손을 고릅니다." },
  2: { title: "상대의 관점", description: "내 손이 이기도록 상대가 낼 손을 고릅니다." },
  3: { title: "관점 전환", description: "문항마다 관점이 바뀝니다. 관점을 먼저 확인하세요." },
};

export const MODE_COPY: Record<RpsMode, { label: string; description: string }> = {
  practice: {
    label: "연습",
    description: "문항마다 정답을 바로 알려줍니다. 라운드를 골라 반복할 수 있어요.",
  },
  real: {
    label: "실전",
    description: "정답을 알려주지 않고 라운드 1 → 2 → 3을 이어서 진행합니다.",
  },
};
