import type { Metadata } from "next";
import Link from "next/link";

import { LiveParticleField } from "@/components/live/live-particle-field";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "만다라트 — 쉬었음.com",
  description: "별처럼 선명한 목표를 한 장의 만다라트에 담아보세요.",
};

export default async function MandalartPage() {
  const user = await getSessionUser();
  const startHref = user?.userId ? `/mandalart/${user.userId}` : "/login";

  return (
    <section className="relative isolate flex min-h-[calc(100svh-52px)] items-center justify-center overflow-hidden bg-[#05070d] px-6 py-24 text-white sm:px-10">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(120%_100%_at_50%_-10%,#16233d_0%,#080c16_45%,#05070d_100%)]" />
      <LiveParticleField className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(82%_62%_at_50%_42%,transparent_0%,rgba(5,7,13,0.68)_100%)]" />

      <div className="relative z-10 mx-auto flex w-full max-w-[760px] flex-col items-center text-center">
        <h1 className="m-0 text-[clamp(2.8rem,6.8vw,5.5rem)] font-bold leading-[1.12] tracking-[-0.07em] text-white">
          목표를 별처럼,
          <br />
          내일을 선명하게.
        </h1>
        <p className="mt-7 max-w-[430px] text-[15px] leading-7 tracking-[-0.025em] text-white/60 sm:text-base">
          나만의 만다라트를 만들고,
          <br className="hidden sm:block" />
          목표를 이뤄보세요.
        </p>
        <Link
          href={startHref}
          className="mt-9 inline-flex min-h-11 items-center rounded-full bg-[#0071e3] px-6 text-[15px] font-semibold tracking-[-0.02em] text-white no-underline shadow-[0_10px_24px_rgba(0,113,227,0.3)] transition-[background-color,transform] duration-200 hover:bg-[#0077ed] hover:shadow-[0_12px_28px_rgba(0,113,227,0.4)]"
        >
          시작하기
        </Link>
      </div>

      <p className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-xs tracking-[-0.02em] text-white/30">
        9개의 큰 목표, 81개의 작은 움직임
      </p>
    </section>
  );
}
