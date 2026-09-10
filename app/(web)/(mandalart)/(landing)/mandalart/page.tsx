import type { Metadata } from "next";
import Link from "next/link";

import { MandalartParticleField } from "@/components/mandalart/mandalart-particle-field";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "만다라트 — 쉬었음.com",
  description: "별처럼 선명한 목표를 한 장의 만다라트에 담아보세요.",
};

const FAQS = [
  {
    question: "만다라트가 무엇인가요?",
    answer:
      "만다라트는 하나의 핵심 목표를 중심으로 8개의 세부 목표를 정리하고, 각 목표를 실행으로 이어갈 수 있도록 돕는 목표 관리 방식입니다.",
  },
  {
    question: "만다라트 계획표는 어떻게 작성하나요?",
    answer:
      "가운데에 가장 이루고 싶은 핵심 목표를 적은 뒤, 주변 칸에 이를 이루기 위한 세부 목표를 나눠 적어보세요. 세부 목표마다 바로 시작할 수 있는 작은 행동까지 정리하면 실행 계획이 더 선명해집니다.",
  },
  {
    question: "만다라트에는 목표를 몇 개까지 작성할 수 있나요?",
    answer:
      "기본 만다라트는 3행 3열의 9칸으로 핵심 목표와 8개의 세부 목표를 정리합니다. 세부 목표를 다시 3행 3열로 확장하면 더 구체적인 실행 항목까지 계획할 수 있습니다.",
  },
  {
    question: "만다라트와 투두리스트의 차이는 무엇인가요?",
    answer:
      "투두리스트가 오늘 처리할 일을 관리한다면, 만다라트는 장기 목표와 그 목표를 이루기 위한 행동의 관계를 한눈에 정리하는 데 적합합니다. 만다라트로 방향을 정한 뒤 필요한 일을 투두리스트에 옮겨 실행할 수 있습니다.",
  },
  {
    question: "만다라트는 누구에게 도움이 되나요?",
    answer:
      "공부, 취업 준비, 운동, 개인 프로젝트처럼 여러 단계가 필요한 목표를 가진 사람에게 도움이 됩니다. 해야 할 일이 막연하게 느껴질 때 목표를 작은 단위로 나누어 시작할 수 있습니다.",
  },
] as const;

export default async function MandalartPage() {
  const user = await getSessionUser();
  const startHref = user?.userId ? `/mandalart/${user.userId}` : "/login";

  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-52px)] items-center justify-center overflow-hidden bg-[#05070d] px-6 py-24 text-white sm:px-10">
        <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(120%_100%_at_50%_-10%,#16233d_0%,#080c16_45%,#05070d_100%)]" />
        <MandalartParticleField className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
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

      <section aria-labelledby="mandalart-faq-title" className="bg-[#05070d] px-6 py-24 text-white sm:px-10">
        <div className="mx-auto w-full max-w-[760px]">
          <p className="text-sm font-semibold tracking-[-0.02em] text-[#4fa3ff]">FAQ</p>
          <h2 id="mandalart-faq-title" className="mt-3 text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
            자주 묻는 질문
          </h2>

          <div className="mt-10 space-y-3">
            {FAQS.map(({ question, answer }) => (
              <details className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-1 sm:px-6" key={question}>
                <summary className="cursor-pointer list-none py-5 text-base font-semibold tracking-[-0.025em] marker:content-none">
                  {question}
                </summary>
                <p className="border-t border-white/10 py-5 text-[15px] leading-7 tracking-[-0.02em] text-white/65">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
