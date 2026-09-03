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

export const GAMES = [
  { title: "가위바위보", competencies: ["순발력", "판단력"], icon: Hand },
  { title: "도형 회전하기", competencies: ["공간지각력"], icon: Rotate3D },
  { title: "약속 정하기", competencies: ["작업기억", "집중력"], icon: CalendarCheck },
  { title: "길 만들기", competencies: ["공간지각", "논리력"], icon: Route },
  { title: "숫자 누르기", competencies: ["순발력", "집중력"], icon: Hash },
  { title: "도형 순서 기억하기", competencies: ["집중력", "작업기억"], icon: Brain },
  { title: "고양이 술래잡기", competencies: ["주의력", "순발력"], icon: Cat },
  { title: "개수 비교", competencies: ["수 감각", "집중력"], icon: Scale },
  { title: "마법약 만들기", competencies: ["규칙 파악", "논리력"], icon: FlaskConical },
];
