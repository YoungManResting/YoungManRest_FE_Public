"use client";

import Link from "next/link";

export default function WebError({ retry }: { retry: () => void }) {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-white px-6 py-20">
      <div className="w-full max-w-[520px] text-center">
        <h1 className="text-[28px] font-bold leading-[1.3] tracking-tight text-[#1a1f29] min-[640px]:text-[32px]">
          문제가 발생했습니다
        </h1>
        <p className="mt-4 text-[15px] leading-[1.7] text-[rgba(3,24,50,0.55)]">
          일시적인 오류로 화면을 표시하지 못했습니다. 잠시 후 다시 시도해
          주세요.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border-0 bg-[#3182f6] px-4 text-[14px] font-semibold text-white"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[rgba(3,24,50,0.12)] px-4 text-[14px] font-semibold text-[rgba(3,24,50,0.65)]"
          >
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}
