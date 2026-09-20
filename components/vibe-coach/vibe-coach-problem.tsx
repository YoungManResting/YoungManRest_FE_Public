import Image from "next/image";

import { StudyScrollArea } from "@/components/study/study-scroll-area";
import type {
  VibeCoachConstraintValue,
  VibeCoachProblemResponse,
} from "@/lib/vibe-coach/types";

function formatConstraint(value: VibeCoachConstraintValue) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "필수" : "해당 없음";
  return String(value);
}

export function VibeCoachProblem({ problem }: { problem: VibeCoachProblemResponse }) {
  return (
    <StudyScrollArea className="h-full overflow-y-auto bg-white">
      <main className="mx-auto w-full max-w-[880px] break-words px-4 py-6 text-[#333d4b] sm:px-6 sm:py-8 xl:px-8">
        {problem.thumbnailUrl ? (
          <div className="relative mb-8 aspect-7/4 overflow-hidden rounded-xl">
            <Image
              alt={problem.thumbnailAlt ?? ""}
              className="object-cover"
              fill
              sizes="(max-width: 768px) 100vw, 784px"
              src={problem.thumbnailUrl}
            />
          </div>
        ) : null}

        <header className="border-b border-[#e5e8eb] pb-7">
          <p className="text-xs font-semibold tracking-[0.12em] text-[#3182f6]">
            문제 {problem.displayOrder}
          </p>
          <h1 className="mt-3 text-[26px] font-bold leading-[1.3] tracking-[-0.03em] text-[#1a1f29] sm:text-[30px]">
            {problem.title}
          </h1>
          <p className="mt-3 text-[15px] leading-7 text-[#6b7684]">
            {problem.learningObjective}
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
            주어진 상황과 조건을 빠짐없이 담아 AI가 적절한 답을 만들 수 있는 프롬프트를 작성해 보세요.
          </p>
          <div className="mt-4 rounded-2xl bg-[#f2f4f6] p-4 sm:p-6">
            <p className="text-[17px] font-semibold leading-7 text-[#333d4b]">
              {problem.scenario}
            </p>
            <h3 className="mt-6 text-[14px] font-semibold text-[#333d4b]">반영해야 할 조건</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7 text-[#4e5968]">
              {problem.constraints.map((constraint) => (
                <li key={constraint.key}>{formatConstraint(constraint.value)}</li>
              ))}
            </ul>
            <h3 className="mt-6 text-[14px] font-semibold text-[#333d4b]">원하는 결과</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7 text-[#4e5968]">
              {problem.expectedOutput.map((output) => <li key={output}>{output}</li>)}
            </ul>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="vibe-coach-exemplar-heading">
          <h2
            id="vibe-coach-exemplar-heading"
            className="text-[22px] font-bold tracking-[-0.02em] text-[#1a1f29]"
          >
            AI 모범 답변
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-[#6b7684]">
            아래와 같은 답변을 얻어낼 수 있도록 프롬프트를 구체적으로 작성해 보세요.
          </p>
          <div className="mt-4 whitespace-pre-wrap rounded-2xl bg-[#f2f4f6] p-4 text-[15px] leading-7 text-[#4e5968] sm:p-6">
            {problem.exemplarResponse}
          </div>
        </section>
      </main>
    </StudyScrollArea>
  );
}
