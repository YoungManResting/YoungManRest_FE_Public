import type { ComponentType, SVGProps } from "react";

import {
  BracketsIcon,
  CalendarIcon,
  PullRequestIcon,
  SparkIcon,
  TerminalIcon,
} from "@/components/icons";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

export type LandingSection = {
  /** 앵커 id — 각 섹션 컴포넌트의 `id`와 반드시 일치해야 한다. */
  id: string;
  label: string;
  icon: IconComponent;
};

/** 문서의 첫 화면(에디터 + 터미널 + CTA). 탐색기의 루트 행이 가리킨다. */
export const INTRO = { id: "intro", label: "쉬었음.com" } as const;

/** 탐색기·모바일 내비게이션·브레드크럼이 공유하는 단일 목록. */
export const SECTIONS: LandingSection[] = [
  { id: "features", label: "기능", icon: BracketsIcon },
  { id: "schedule", label: "일정 관리", icon: CalendarIcon },
  { id: "review", label: "코드 리뷰", icon: PullRequestIcon },
  { id: "steps", label: "사용 흐름", icon: TerminalIcon },
  { id: "start", label: "시작하기", icon: SparkIcon },
];

/** 스크롤 스파이가 훑는 순서 — 문서에 등장하는 순서와 같다. */
export const SECTION_IDS: string[] = [
  INTRO.id,
  ...SECTIONS.map((section) => section.id),
];

export function sectionLabel(id: string) {
  return id === INTRO.id
    ? INTRO.label
    : (SECTIONS.find((section) => section.id === id)?.label ?? INTRO.label);
}
