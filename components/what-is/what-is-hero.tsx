import Image from "next/image";
import Link from "next/link";

import heroSky from "@/public/images/landing/hero-sky.webp";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";
import { WHAT_IS_INDEX_COPY } from "@/lib/what-is/index-copy";
import type { WhatIsLocale } from "@/lib/what-is/locales";

/** What Is의 목적과 최신 글을 소개하는 전용 히어로. */
export function WhatIsHero({ href, locale = "ko" }: { href?: string; locale?: WhatIsLocale }) {
  const copy = WHAT_IS_COPY[locale];
  const indexCopy = WHAT_IS_INDEX_COPY[locale];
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
        <h1 className="mx-auto max-w-[760px] text-balance text-[36px] font-medium leading-[1.15] tracking-[-0.055em] text-[#1d1d1f] min-[480px]:text-[44px]">
          <span className="block whitespace-nowrap">What Is</span>
          <span className="block [overflow-wrap:anywhere]">{copy.tagline}</span>
        </h1>
        <div className="mx-auto mt-7 max-w-[760px] space-y-3 text-[15px] leading-[1.6] tracking-[-0.02em] text-[#4e5968] sm:text-base">
          {indexCopy.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        {href ? (
          <div className="mt-8 flex justify-center">
            <Link
              href={href}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
            >
              {indexCopy.button}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
