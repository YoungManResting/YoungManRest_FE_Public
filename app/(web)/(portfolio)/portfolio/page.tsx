import type { Metadata } from "next";
import Link from "next/link";

import { LiveParticleField } from "@/components/live/live-particle-field";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "나만의 포트폴리오 만들기 - 쉬었음.com",
  description: "노션처럼 작성하고 공유하는 나만의 개발 포트폴리오",
};

export default async function PortfolioPage() {
  const user = await getSessionUser();
  const startHref = user?.userId ? `/portfolio/${user.userId}/edit` : "/login";

  return (
    <section className="relative isolate flex min-h-[calc(100svh-52px)] items-center justify-center overflow-hidden bg-[#05070d] px-6 py-24 text-white sm:px-10">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(120%_100%_at_50%_-10%,#16233d_0%,#080c16_45%,#05070d_100%)]" />
      <LiveParticleField className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(82%_62%_at_50%_42%,transparent_0%,rgba(5,7,13,0.68)_100%)]" />

      <div className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col items-center text-center">
        <p className="text-sm font-semibold tracking-[-0.02em] text-[#78b9ff]">PORTFOLIO</p>
        <h1 className="mt-4 text-[clamp(2.8rem,6.8vw,5.5rem)] font-bold leading-[1.12] tracking-[-0.07em] text-white">
          나를 가장 나답게,
          <br />
          한 장의 포트폴리오로.
        </h1>
        <p className="mt-7 max-w-[470px] text-[15px] leading-7 tracking-[-0.025em] text-white/60 sm:text-base">
          프로젝트와 경험을 노션처럼 자유롭게 기록하고,
          <br className="hidden sm:block" />
          나만의 링크로 공유해 보세요.
        </p>
        <Link
          className="mt-9 inline-flex min-h-11 items-center rounded-full bg-[#0071e3] px-6 text-[15px] font-semibold tracking-[-0.02em] text-white no-underline shadow-[0_10px_24px_rgba(0,113,227,0.3)] transition-[background-color,transform] duration-200 hover:bg-[#0077ed]"
          href={startHref}
        >
          포트폴리오 만들기
        </Link>
      </div>
    </section>
  );
}
