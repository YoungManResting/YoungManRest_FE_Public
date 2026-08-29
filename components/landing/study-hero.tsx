import Link from "next/link";

import { ParticleText } from "./particle-text";

/** 현재 제공 중인 스터디 기능을 소개하는 루트 페이지 히어로. */
export function StudyHero() {
  return (
    <section className="flex min-h-[520px] items-center bg-white px-6 py-12">
      <div className="mx-auto w-full max-w-[1000px]">
        <ParticleText
          text="알고리즘이 쉬워진다"
          className="h-[260px] sm:h-[320px]"
          color="#0071e3"
          highlightColor="#5ac8fa"
          trigger="hover"
          fontSize="clamp(3rem, 10vw, 7rem)"
          fontWeight={800}
        />
        <div className="mt-2 flex justify-center">
          <Link
            href="/study"
            className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white no-underline transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985]"
          >
            시작하기
          </Link>
        </div>
      </div>
    </section>
  );
}
