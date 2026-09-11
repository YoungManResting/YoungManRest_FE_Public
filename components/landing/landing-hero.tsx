import Image from "next/image";

import heroSky from "@/public/images/landing/hero-sky.webp";

import { LandingHeroContent } from "./landing-hero-content";

/** 현재 제공 중인 스터디 기능을 소개하는 루트 페이지 히어로. */
export function LandingHero({
  text,
  href,
  actionLabel,
  animated,
  description,
}: {
  text?: string;
  href?: string;
  actionLabel?: string;
  animated?: boolean;
  description?: string[];
}) {
  return (
    <section className="relative z-10 isolate -mt-[52px] flex min-h-[472px] items-center overflow-hidden rounded-b-[32px] bg-[#d9eef5] px-6 pb-16 pt-[116px] shadow-[0_8px_24px_rgba(15,23,42,0.08)] min-[640px]:min-h-[532px]">
      <Image
        src={heroSky}
        alt=""
        aria-hidden="true"
        fill
        preload
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-white/20"
      />
      <LandingHeroContent
        text={text}
        href={href}
        actionLabel={actionLabel}
        animated={animated}
        description={description}
      />
    </section>
  );
}
