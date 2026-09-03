import type { ComponentType } from "react";

import { AppointmentGame } from "@/components/games/appointment/appointment-game";
import { CatChaseGame } from "@/components/games/cat-chase/cat-chase-game";
import { CountCompareGame } from "@/components/games/count-compare/count-compare-game";
import { NbackGame } from "@/components/games/nback/nback-game";
import { NumberPressGame } from "@/components/games/number-press/number-press-game";
import { PathGame } from "@/components/games/path/path-game";
import { PotionGame } from "@/components/games/potion/potion-game";
import { RotationGame } from "@/components/games/rotation/rotation-game";
import { RpsGame } from "@/components/games/rps/rps-game";

/** 게임 키를 실제 플레이 화면에 연결한다. */
export const GAME_COMPONENTS: Record<string, ComponentType<{ isLoggedIn: boolean }>> = {
  rps: RpsGame,
  rotation: RotationGame,
  appointment: AppointmentGame,
  path: PathGame,
  "number-press": NumberPressGame,
  nback: NbackGame,
  "cat-chase": CatChaseGame,
  "count-compare": CountCompareGame,
  potion: PotionGame,
};
