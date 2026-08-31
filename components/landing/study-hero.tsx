import { LandingHeroSequence } from "./landing-hero-sequence";

/** 현재 제공 중인 스터디 기능을 소개하는 루트 페이지 히어로. */
export function StudyHero() {
  return (
    <section className="flex items-start bg-white px-6 py-12">
      <LandingHeroSequence />
    </section>
  );
}
