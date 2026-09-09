"use client";

import Link from "next/link";
import { useState } from "react";

import { TextType } from "./text-type";

/** Staggers the landing hero's typed brand, message, and primary action. */
export function LandingHeroContent() {
  const [isPrimaryActionVisible, setIsPrimaryActionVisible] = useState(false);
  const revealPrimaryAction = () => setIsPrimaryActionVisible(true);

  return (
    <div className="mx-auto w-full max-w-[1000px] text-center">
      <TextType
        text={"쉬었음.com\n알고리즘이 쉬워졌음."}
        className="min-h-[2.3em] text-[36px] min-[480px]:text-[44px] font-medium leading-[1.15] tracking-[-0.055em] text-[#1d1d1f]"
        typingSpeed={77}
        initialDelay={250}
        onComplete={revealPrimaryAction}
      />

      <div
        className="mt-8 flex translate-y-[18px] justify-center opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none"
        data-shown={isPrimaryActionVisible}
      >
        <Link
          href="/study"
          className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
        >
          시작하기
        </Link>
      </div>
    </div>
  );
}
