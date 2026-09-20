import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "바이브코치는 어떤 서비스인가요?",
    answer:
      "바이브코치는 일상과 학습, 업무에서 AI를 더 잘 활용할 수 있도록 돕는 실전형 코칭 서비스입니다. 단순히 AI의 답을 받는 데 그치지 않고, 목적과 상황, 조건을 빠짐없이 담은 프롬프트를 직접 작성해 보며 AI와 협업하는 방법을 익힐 수 있습니다.",
  },
  {
    question: "누가 이용할 수 있나요?",
    answer:
      "초·중·고등학생, 대학생, 직장인, 시니어를 위한 문제를 준비하고 있습니다. 첫 화면에서 나와 가장 가까운 대상을 선택하면 해당 대상의 생활·학습·업무 맥락에 맞춘 문제 목록으로 이동합니다.",
  },
  {
    question: "어떻게 시작하면 되나요?",
    answer:
      "대상을 선택한 뒤 풀어 보고 싶은 문제를 고르면 됩니다. 문제 화면에서 상황, 꼭 반영해야 할 조건, 원하는 결과를 확인하고 이를 바탕으로 AI에게 요청할 프롬프트를 작성해 보세요. 작성 중에는 화면의 AI 에이전트와 대화하며 생각을 정리할 수 있습니다.",
  },
  {
    question: "문제를 풀면 무엇을 배우게 되나요?",
    answer:
      "좋은 AI 활용은 질문을 구체화하는 데서 시작합니다. 바이브코치의 문제는 필요한 맥락을 파악하고, 조건을 정리하고, 원하는 결과물의 형식을 분명히 요청하는 연습에 초점을 둡니다. 문제별 학습 목표와 모범 답변도 함께 확인할 수 있어 내 요청이 빠뜨린 내용을 돌아볼 수 있습니다.",
  },
  {
    question: "AI를 처음 써보는데도 이용할 수 있나요?",
    answer:
      "네. AI 사용 경험이 많지 않아도 문제에 제시된 상황과 조건을 하나씩 읽으며 시작할 수 있습니다. 처음부터 완벽한 프롬프트를 쓰기보다, 무엇을 원하는지 자신의 말로 적어 본 뒤 AI 에이전트의 도움을 받아 구체화해 보세요.",
  },
  {
    question: "문제의 모범 답변은 정답인가요?",
    answer:
      "모범 답변은 문제의 조건을 충실히 반영했을 때 얻을 수 있는 한 가지 예시입니다. 같은 목적이라도 요청하는 사람의 상황과 표현 방식에 따라 더 적절한 프롬프트와 결과가 달라질 수 있습니다. 모범 답변을 그대로 외우기보다, 어떤 맥락과 조건이 담겼는지 비교하며 활용하는 것이 좋습니다.",
  },
  {
    question: "바이브코치가 말하는 AI 활용 역량은 무엇인가요?",
    answer:
      "AI 활용 역량은 특정 도구의 기능을 많이 아는 것만을 뜻하지 않습니다. 내 문제를 분명히 정의하고, AI가 이해할 수 있도록 상황과 기준을 전달하며, 나온 결과를 목적에 맞게 검토·수정하는 능력까지 포함합니다. 바이브코치는 이 과정을 반복 연습할 수 있도록 돕습니다.",
  },
] as const;

/** 바이브코치의 대상별 문제 풀이 방식과 AI 활용 목적을 안내하는 FAQ. */
export function VibeCoachFaq() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };

  return (
    <section className="px-6 py-24 sm:py-32" aria-labelledby="vibe-coach-faq-title">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto w-full max-w-[860px]">
        <h2
          id="vibe-coach-faq-title"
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
