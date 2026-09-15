/** 프롬프트 작성 실습의 문제와 AI 모범 답변을 보여 주는 메인 패널. */
import Image from "next/image";

import styles from "@/components/vibe-coach/vibe-coach-problem.module.css";

export function VibeCoachProblem() {
  return (
    <div className={`${styles.panel} h-full overflow-y-auto bg-white`}>
      <main className="mx-auto w-full max-w-[880px] px-5 py-8 text-[#333d4b] sm:px-12 sm:py-12">
        <div className="relative mb-8 aspect-7/4 overflow-hidden rounded-xl">
          <Image
            alt="손주를 위해 닭가슴살 감자 달걀볶음밥을 준비하는 모습"
            className="object-cover"
            fill
            sizes="(max-width: 768px) 100vw, 784px"
            src="/images/vibe-coach/grandchild-cooking.webp"
          />
        </div>

        <header className="border-b border-[#e5e8eb] pb-7">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#3182f6]">
            PROMPT CHALLENGE 01
          </p>
          <h1 className="mt-3 text-[30px] font-bold leading-[1.3] tracking-[-0.03em] text-[#1a1f29] sm:text-[34px]">
            손주한테 요리해주기
          </h1>
          <p className="mt-3 text-[15px] leading-7 text-[#6b7684]">
            상황과 조건을 구체적으로 전달하는 프롬프트를 작성해 보세요.
          </p>
        </header>

        <section className="mt-9" aria-labelledby="vibe-coach-problem-heading">
          <h2
            id="vibe-coach-problem-heading"
            className="text-[22px] font-bold tracking-[-0.02em] text-[#1a1f29]"
          >
            문제
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-[#6b7684]">
            주어진 상황과 조건을 빠짐없이 담아, AI가 알맞은 메뉴를 추천하도록 프롬프트를 작성해 보세요.
          </p>
          <div className="mt-4 rounded-2xl bg-[#f2f4f6] p-6 sm:p-8">
            <p className="text-[17px] font-semibold leading-7 text-[#333d4b]">
              이번 주말, 일곱 살 손주가 집에 놀러 옵니다. 아이가 맛있게 먹을 수
              있는 저녁 메뉴를 AI에게 추천받아 보세요.
            </p>
            <p className="mt-5 leading-7 text-[#4e5968]">
              냉장고에는 닭가슴살, 감자, 당근, 달걀이 있고 조리 시간은 30분입니다.
              매운 음식은 피해야 합니다. 오른쪽 채팅창에 AI가 좋은 답을 낼 수 있도록
              역할, 상황, 제약 조건, 원하는 답변 형식을 포함한 프롬프트를 작성하세요.
            </p>
          </div>
        </section>

        <section
          className="mt-10"
          aria-labelledby="vibe-coach-exemplar-heading"
        >
          <h2
            id="vibe-coach-exemplar-heading"
            className="text-[22px] font-bold tracking-[-0.02em] text-[#1a1f29]"
          >
            AI 모범 답변
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-[#6b7684]">
            아래와 같은 답변을 얻어낼 수 있도록 프롬프트를 구체적으로 작성해 보세요.
          </p>
          <div className="mt-4 rounded-2xl bg-[#f2f4f6] p-6 sm:p-8">
            <p className="text-[15px] leading-7 text-[#4e5968]">
              닭가슴살, 감자, 당근, 달걀로 순한 닭가슴살 감자 달걀볶음밥을 만들어 보세요.
              재료를 잘게 썰어 익히면 일곱 살 아이도 먹기 편하고, 30분 안에 완성할 수 있습니다.
            </p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-7 text-[#4e5968]">
              <li>감자와 당근은 잘게 썰어 먼저 부드럽게 익혀 주세요.</li>
              <li>닭가슴살은 한입 크기로 잘라 충분히 익힌 뒤 채소와 함께 볶아 주세요.</li>
              <li>밥과 달걀을 넣고 고루 섞되, 간은 소금 대신 간장 몇 방울 정도로 가볍게 맞춰 주세요.</li>
            </ol>
            <p className="mt-4 text-[15px] leading-7 text-[#4e5968]">
              아이 몫은 식기 전에 작은 접시에 덜어 주고, 감자와 당근이 충분히 부드러운지 확인해 주세요.
              달걀·닭고기 알레르기나 싫어하는 채소가 있는지도 먼저 물어보면 더 안전한 메뉴를 추천할 수 있어요.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
