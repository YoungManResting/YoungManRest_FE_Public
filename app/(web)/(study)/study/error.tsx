"use client";

import Link from "next/link";

export default function StudyError({ reset }: { reset: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center bg-code-bg px-5 text-center">
      <div>
        <h2 className="text-[16px] font-semibold text-code-fg">
          스터디 정보를 불러오지 못했습니다
        </h2>
        <p className="mt-2 text-[12.5px] text-code-faint">
          잠시 후 다시 시도해주세요.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-accent px-4 py-2 text-[12px] font-semibold text-white"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="rounded-lg border border-code-border px-4 py-2 text-[12px] font-semibold text-code-dim"
          >
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}
