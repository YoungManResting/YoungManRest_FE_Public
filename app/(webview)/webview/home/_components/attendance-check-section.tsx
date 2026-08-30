"use client";

import { useState } from "react";

import { HighFiveOverlay } from "./high-five-overlay";

/** 홈 첫 섹션의 출석 체크 카드. */
export function AttendanceCheckSection({ nickname }: { nickname: string }) {
  const [isHighFiveOpen, setIsHighFiveOpen] = useState(false);

  return (
    <section
      aria-label="출석체크"
      className="rounded-lg bg-[#F2F2F7] px-5 py-5"
    >
      <h2 className="text-[17px] font-bold tracking-[-0.02em] text-[#191f28]">
        {nickname}님, 오늘도 파이팅 해 볼까요?
      </h2>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => setIsHighFiveOpen(true)}
          className="mt-4 inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#3182f6] px-4 text-[15px] font-bold tracking-[-0.02em] text-white transition-transform hover:bg-[#1b64da] active:scale-[0.97]"
        >
          출석하기
          <span aria-hidden="true" className="text-[17px] leading-none">
            🖐
          </span>
        </button>
      </div>

      {isHighFiveOpen && (
        <HighFiveOverlay onClose={() => setIsHighFiveOpen(false)} />
      )}
    </section>
  );
}
