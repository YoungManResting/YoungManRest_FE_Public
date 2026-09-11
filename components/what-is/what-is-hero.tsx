import Image from "next/image";
import Link from "next/link";

import heroSky from "@/public/images/landing/hero-sky.webp";

const DESCRIPTION = [
  "개발을 배우다 보면 오픈소스는 무엇인지, GitHub는 왜 필요한지처럼 익숙하지만 선뜻 설명하기 어려운 질문을 자주 만나게 됩니다. 검색 결과와 용어는 많지만, 개념이 등장한 이유와 실제로 어떻게 쓰이는지까지 한 번에 이해하기는 쉽지 않습니다.",
  "What Is는 사람들이 한 번쯤 궁금해했던 기술 주제를 읽기 쉽게 풀어낸 페이지입니다. 한 주제의 뜻부터 배경, 작동 방식, 활용 사례와 한계까지 차근차근 살펴보며, 다음 문서와 대화를 더 잘 이해할 수 있는 출발점을 만듭니다.",
] as const;

/** What Is의 목적과 최신 글을 소개하는 전용 히어로. */
export function WhatIsHero({ href }: { href?: string }) {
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
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-white/20" />
      <div className="mx-auto w-full max-w-[1000px] text-center">
        <h1 className="inline-block min-h-[2.3em] text-[36px] font-medium leading-[1.15] tracking-[-0.055em] text-[#1d1d1f] min-[480px]:text-[44px]">
          <span className="whitespace-nowrap">What Is</span>
          <br />
          <span className="whitespace-nowrap">기술을 쉽게 이해합니다.</span>
        </h1>
        <div className="mx-auto mt-7 max-w-[760px] space-y-3 text-[15px] leading-[1.6] tracking-[-0.02em] text-[#4e5968] sm:text-base">
          {DESCRIPTION.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        {href ? (
          <div className="mt-8 flex justify-center">
            <Link
              href={href}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
            >
              읽어보기
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
