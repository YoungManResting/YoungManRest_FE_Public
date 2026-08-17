"use client";

import { useState } from "react";

import { HighFiveOverlay } from "./high-five-overlay";

/** 홈 첫 섹션의 출석 체크 카드. */
export function AttendanceCheckSection({ nickname }: { nickname: string }) {
  const [isHighFiveOpen, setIsHighFiveOpen] = useState(false);

  return (
    <section
      aria-label="출석 체크"
      className="flex items-center justify-between gap-4 rounded-lg bg-[#E8F3FF] px-5 py-5"
    >
      <p className="min-w-0 text-[17px] font-bold leading-[1.4] tracking-[-0.02em] text-[#191f28]">
        {nickname}님 안녕하세요
      </p>
      <button
        type="button"
        onClick={() => setIsHighFiveOpen(true)}
        className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#3182f6] px-4 text-[15px] font-bold tracking-[-0.02em] text-white transition-transform hover:bg-[#1b64da] active:scale-[0.97]"
      >
        출석하기
        <span aria-hidden="true" className="text-[17px] leading-none">
          🖐
        </span>
      </button>

      {isHighFiveOpen && (
        <HighFiveOverlay onClose={() => setIsHighFiveOpen(false)} />
      )}
    </section>
  );
}
