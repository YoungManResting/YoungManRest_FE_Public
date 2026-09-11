import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "What Is는 어떤 페이지인가요?",
    answer:
      "What Is는 오픈소스, GitHub처럼 한 번쯤 궁금해했던 기술 주제를 처음부터 차근차근 설명하는 읽기 중심 페이지입니다. 개념의 뜻뿐 아니라 등장한 배경, 작동 방식, 활용 사례와 한계까지 함께 정리합니다.",
  },
  {
    question: "개발을 처음 시작한 사람도 읽을 수 있나요?",
    answer:
      "네. 특정 기술을 이미 사용해 본 사람만을 전제로 하지 않습니다. 낯선 용어는 먼저 맥락과 함께 설명하고, 개념 사이의 관계를 따라갈 수 있도록 글의 흐름을 구성합니다.",
  },
  {
    question: "What Is 글을 읽으면 무엇을 알 수 있나요?",
    answer:
      "하나의 기술이 무엇인지뿐 아니라 왜 등장했는지, 실제로 어디에 쓰이는지, 비슷한 개념과 무엇이 다른지, 사용할 때 무엇을 주의해야 하는지를 한 글 안에서 파악할 수 있습니다.",
  },
  {
    question: "공식 문서나 원문을 대신하는 자료인가요?",
    answer:
      "아닙니다. What Is는 복잡한 주제를 이해하기 위한 출발점입니다. 실제 도입, 설정, 라이선스·보안 판단처럼 최신성과 정확한 조건이 중요한 일은 반드시 해당 기술의 공식 문서와 원문을 함께 확인해야 합니다.",
  },
  {
    question: "새로운 주제는 계속 추가되나요?",
    answer:
      "네. 사람들이 자주 검색하거나 실무와 학습 과정에서 반복해서 궁금해하는 주제를 중심으로 새로운 설명 글을 추가합니다.",
  },
] as const;

/** What Is의 주제와 읽는 방법을 설명하는 FAQ. */
export function WhatIsFaq() {
  return (
    <section className="px-6 py-24 sm:py-32" aria-labelledby="what-is-faq-heading">
      <div className="mx-auto w-full max-w-[860px]">
        <h2
          id="what-is-faq-heading"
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
