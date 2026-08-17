import Link from "next/link";

import { SiteHeader } from "@/components/layout/site-header";

export default function WebNotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader minimal />
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="w-full max-w-[520px] text-center">
          <p className="text-[13px] font-bold tracking-wide text-[#3182f6]">
            404
          </p>
          <h1 className="mt-3 text-[28px] font-bold leading-[1.3] tracking-tight text-[#1a1f29] min-[640px]:text-[32px]">
            페이지를 찾을 수 없습니다
          </h1>
          <p className="mt-4 text-[15px] leading-[1.7] text-[rgba(3,24,50,0.55)]">
            주소가 바뀌었거나 삭제된 페이지입니다. 입력한 주소를 다시 확인해
            주세요.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#3182f6] px-4 text-[14px] font-semibold text-white"
            >
              홈으로 이동
            </Link>
            <Link
              href="/study"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[rgba(3,24,50,0.12)] px-4 text-[14px] font-semibold text-[rgba(3,24,50,0.65)]"
            >
              스터디 둘러보기
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
