"use client";

import Link from "next/link";
import { useState } from "react";

import { TextType } from "./text-type";

/** Staggers the landing hero's typed brand, message, and primary action. */
export function LandingHeroContent({
  text = "쉬었음.com\n알고리즘이 쉬워졌음.",
  href = "/study",
  actionLabel = "시작하기",
  animated = true,
  description,
}: {
  text?: string;
  href?: string;
  actionLabel?: string;
  animated?: boolean;
  description?: string[];
}) {
  const [isPrimaryActionVisible, setIsPrimaryActionVisible] = useState(!animated);
  const revealPrimaryAction = () => setIsPrimaryActionVisible(true);
  const titleClassName =
    "inline-block min-h-[2.3em] text-[36px] min-[480px]:text-[44px] font-medium leading-[1.15] tracking-[-0.055em] text-[#1d1d1f]";

  return (
    <div className="mx-auto w-full max-w-[1000px] text-center">
      {animated ? (
        <TextType
          text={text}
          className={titleClassName}
          typingSpeed={77}
          initialDelay={250}
          onComplete={revealPrimaryAction}
        />
      ) : (
        <h1 className={titleClassName}>
          {text.split("\n").map((line, index) => (
            <span key={`${line}-${index}`} className="whitespace-nowrap">
              {index > 0 && <br />}
              {line}
            </span>
          ))}
        </h1>
      )}

      {description ? (
        <div className="mx-auto mt-7 max-w-[760px] space-y-3 text-[15px] leading-[1.6] tracking-[-0.02em] text-[#4e5968] sm:text-base">
          {description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ) : null}

      {href ? (
        <div
          className="mt-8 flex translate-y-[18px] justify-center opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[shown=true]:translate-y-0 data-[shown=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none"
          data-shown={isPrimaryActionVisible}
        >
          <Link
            href={href}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
          >
            {actionLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
