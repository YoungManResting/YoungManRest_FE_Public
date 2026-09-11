import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "쉬었음.com은 어떤 서비스인가요?",
    answer:
      "쉬었음.com은 목표를 세우고, 오늘의 일을 실행하고, 함께 공부한 경험을 기록·공유하는 과정을 한곳에서 이어갈 수 있도록 만든 개인 성장 플랫폼입니다. 필요한 기능만 골라 독립적으로 사용할 수도 있습니다.",
  },
  {
    question: "스터디에서는 무엇을 할 수 있나요?",
    answer:
      "스터디 그룹을 만들거나 초대를 받아 참여하고, 일정과 학습 자료를 함께 관리할 수 있습니다. 문제 풀이용 소스 코드, 개인 메모, 댓글 기반의 논의를 같은 작업 공간에서 이어갈 수 있습니다.",
  },
  {
    question: "Todo와 만다라트는 어떻게 다르게 사용하나요?",
    answer:
      "만다라트는 큰 목표를 세부 목표와 작은 행동으로 나누어 방향을 정리하는 도구입니다. Todo는 날짜별 할 일, 완료 여부, 순서를 관리하며 오늘의 실행에 집중하도록 돕습니다. 목표가 막막할 때는 만다라트로 방향을 잡고, 당장 할 일은 Todo에 적어 실행해 보세요.",
  },
  {
    question: "만다라트에 작성한 내용은 저장되나요?",
    answer:
      "로그인한 사용자의 만다라트는 81칸 구성으로 저장되며, 입력 후 자동 저장됩니다. 핵심 목표와 세부 목표의 관계를 한눈에 보면서 계획을 계속 다듬을 수 있습니다.",
  },
  {
    question: "커뮤니티에서는 어떤 도움을 받을 수 있나요?",
    answer:
      "공부, 개발, 취업 준비 과정에서 생기는 고민과 경험을 게시글과 댓글로 나눌 수 있습니다. 혼자 해결하기 어려운 문제를 질문하고, 다른 사람의 경험을 참고하며 다음 행동을 정하는 데 활용할 수 있습니다.",
  },
] as const;

/** 루트와 What Is 랜딩에서 공유하는 서비스 FAQ. */
export function LandingFaq() {
  return (
    <section className="px-6 py-24 sm:py-32" aria-labelledby="faq-heading">
      <div className="mx-auto w-full max-w-[860px]">
        <h2
          id="faq-heading"
          className="text-[36px] font-medium leading-[1.18] tracking-[-0.055em] text-[#1d1d1f]"
        >
          자주 묻는 질문(FAQ)
        </h2>

        <div className="mt-12">
          {FAQS.map(({ answer, question }) => (
            <details key={question} className="group">
              <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                <span>{question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                />
              </summary>
              <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
