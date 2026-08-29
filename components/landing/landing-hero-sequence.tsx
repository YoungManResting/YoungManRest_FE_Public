"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { TextType } from "./text-type";

/** Staggers the landing hero's typed brand, message, and primary action. */
export function LandingHeroSequence() {
  const [showCta, setShowCta] = useState(false);
  const showPrimaryAction = useCallback(() => setShowCta(true), []);

  return (
    <div className="mx-auto w-full max-w-[1000px] text-center">
      <TextType
        text={"쉬었음.com\n알고리즘이 쉬워졌음."}
        className="text-[clamp(2.4rem,6vw,4.5rem)] font-extrabold leading-[1.15] tracking-[-0.055em] text-[#1d1d1f]"
        typingSpeed={100}
        initialDelay={250}
        onComplete={showPrimaryAction}
      />

      <div className="reveal mt-8 flex justify-center" data-shown={showCta}>
        <Link
          href="/study"
          className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
        >
          시작하기
        </Link>
      </div>
    </div>
  );
}
