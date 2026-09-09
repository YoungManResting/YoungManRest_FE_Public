import {
  Brain,
  CalendarCheck,
  Cat,
  FlaskConical,
  Hand,
  Hash,
  Rotate3D,
  Route,
  Scale,
} from "lucide-react";

export function createGameSlug(title: string) {
  return title
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/** `gameKey`는 게임 모듈과 기록 저장(`/api/games/{gameKey}/sessions`)에서 쓰는 식별자다. */
export const GAMES = [
  { gameKey: "rps", title: "가위바위보", competencies: ["순발력", "판단력"], icon: Hand },
  { gameKey: "rotation", title: "도형 회전하기", competencies: ["공간지각력"], icon: Rotate3D },
  {
    gameKey: "appointment",
    title: "약속 정하기",
    competencies: ["작업기억", "집중력"],
    icon: CalendarCheck,
  },
  { gameKey: "path", title: "길 만들기", competencies: ["공간지각", "논리력"], icon: Route },
  {
    gameKey: "number-press",
    title: "숫자 누르기",
    competencies: ["순발력", "집중력"],
    icon: Hash,
  },
  {
    gameKey: "nback",
    title: "도형 순서 기억하기",
    competencies: ["집중력", "작업기억"],
    icon: Brain,
  },
  {
    gameKey: "cat-chase",
    title: "고양이 술래잡기",
    competencies: ["주의력", "순발력"],
    icon: Cat,
  },
  { gameKey: "count-compare", title: "개수 비교", competencies: ["수 감각", "집중력"], icon: Scale },
  {
    gameKey: "potion",
    title: "마법약 만들기",
    competencies: ["규칙 파악", "논리력"],
    icon: FlaskConical,
  },
];
