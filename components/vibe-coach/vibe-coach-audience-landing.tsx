import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { StudyScrollArea } from "@/components/study/study-scroll-area";
import { VibeCoachFaq } from "@/components/vibe-coach/vibe-coach-faq";
import { vibeCoachAudienceImage } from "@/lib/vibe-coach/audience-images";
import { getVibeCoachAudienceFaqs } from "@/lib/vibe-coach/faqs";
import type { VibeCoachProblemSummary } from "@/lib/vibe-coach/types";
import { vibeCoachProblemHref } from "@/lib/vibe-coach/urls";

const STEPS = [
  {
    title: "문제를 고릅니다",
    description:
      "문제 목록에서 지금 관심 있는 상황을 하나 고릅니다. 순서대로 풀어도 좋고, 필요한 문제만 골라 풀어도 됩니다.",
  },
  {
    title: "프롬프트를 직접 씁니다",
    description:
      "상황, 꼭 반영해야 할 조건, 원하는 결과를 확인하고 AI에게 보낼 요청을 내 말로 작성해 봅니다.",
  },
  {
    title: "코치와 함께 다듬습니다",
    description:
      "화면의 AI 에이전트와 대화하며 빠뜨린 조건을 찾고, 모범 답변과 비교해 내 요청을 되돌아봅니다.",
  },
] as const;

const SKILLS = [
  {
    title: "맥락을 파악하는 힘",
    description:
      "내가 무엇을 원하는지, 어떤 상황에 놓여 있는지 먼저 정리하는 연습을 합니다.",
  },
  {
    title: "조건을 전달하는 힘",
    description:
      "머릿속 기준을 AI가 이해할 수 있는 조건과 형식으로 바꿔 쓰는 연습을 합니다.",
  },
  {
    title: "결과를 검토하는 힘",
    description:
      "돌아온 답이 목적에 맞는지 확인하고, 부족한 부분을 다시 요청하는 연습을 합니다.",
  },
] as const;

/** 대상 루트 화면의 메인 패널 — 캐릭터와 설명으로 해당 대상의 코칭을 소개한다. */
export function VibeCoachAudienceLanding({
  audienceName,
  audienceSlug,
  problems,
}: {
  audienceName: string;
  audienceSlug: string;
  problems: VibeCoachProblemSummary[];
}) {
  const [firstProblem] = problems;
  const { src, isCutout } = vibeCoachAudienceImage(audienceName);
  const startHref = firstProblem
    ? vibeCoachProblemHref(audienceSlug, firstProblem)
    : null;

  return (
    <StudyScrollArea
      data-text-floor-exempt
      className="h-full overflow-y-auto bg-white"
    >
      <div className="mx-auto w-full max-w-[880px] px-5 py-10 text-[#333d4b] sm:px-12 sm:py-14">
        <section className="flex flex-col-reverse items-center gap-8 sm:flex-row sm:items-center sm:gap-10">
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h1 className="m-0 text-[30px] leading-[1.18] font-semibold tracking-[-0.045em] text-balance break-keep text-[#111319] sm:text-[46px]">
              {audienceName} 맞춤 AI 코칭
            </h1>
            <p className="mt-5 mb-0 text-[19px] leading-[1.45] font-medium tracking-[-0.035em] text-balance break-keep text-[#26313f] sm:text-[24px]">
              {audienceName}의 생활·학습·업무 맥락에서 실제로 마주치는 상황을 문제로
              만들었습니다. 정답을 받아 적는 대신, AI에게 보낼 요청을 직접 써 보며 AI
              활용 능력을 키워보세요.
            </p>

            <div className="mt-7 flex justify-center sm:justify-start">
              {startHref && (
                <Link
                  href={startHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0063c1] px-5 py-3 text-[14px] font-semibold tracking-[-0.01em] text-white no-underline transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-[#0057ab] focus-visible:ring-2 focus-visible:ring-[#0063c1] focus-visible:ring-offset-2"
                >
                  첫 문제부터 시작하기
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </div>
          </div>

          <div className="relative aspect-[4/5] w-full max-w-[200px] shrink-0 overflow-hidden rounded-2xl bg-[#f2f4f6] sm:w-[220px] sm:max-w-none">
            <Image
              alt=""
              className={
                isCutout
                  ? "object-contain object-bottom px-2 pt-2"
                  : "object-cover"
              }
              fill
              priority
              sizes="220px"
              src={src}
            />
          </div>
        </section>

        <section className="mt-14" aria-labelledby="vibe-coach-steps-heading">
          <h2
            id="vibe-coach-steps-heading"
            className="m-0 text-[30px] leading-[1.18] font-medium tracking-[-0.055em] text-[#1d1d1f] sm:text-[36px]"
          >
            이렇게 진행됩니다
          </h2>
          <p className="mt-2.5 mb-0 text-[15px] leading-[1.6] font-medium break-keep text-[#5c6471] sm:text-base">
            한 문제를 푸는 데 오래 걸리지 않습니다. 세 단계로 충분합니다.
          </p>
          <ol className="m-0 mt-5 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex min-w-0 flex-col rounded-2xl bg-[#f2f4f6] p-5"
              >
                <span
                  aria-hidden
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-bold text-[#3182f6] tabular-nums"
                >
                  {index + 1}
                </span>
                <span className="mt-4 text-[18px] leading-[1.3] font-semibold tracking-[-0.03em] break-keep text-[#1d1d1f] sm:text-[20px]">
                  {step.title}
                </span>
                <span className="mt-2 text-[15px] leading-[1.7] font-medium break-keep text-[#5c6471]">
                  {step.description}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14" aria-labelledby="vibe-coach-skills-heading">
          <h2
            id="vibe-coach-skills-heading"
            className="m-0 text-[30px] leading-[1.18] font-medium tracking-[-0.055em] text-[#1d1d1f] sm:text-[36px]"
          >
            무엇을 배우게 되나요?
          </h2>
          <p className="mt-2.5 mb-0 text-[15px] leading-[1.6] font-medium break-keep text-[#5c6471] sm:text-base">
            좋은 AI 활용은 도구의 기능을 외우는 일이 아니라, 질문을 구체화하는 일에서
            시작합니다.
          </p>
          <ul className="m-0 mt-5 grid list-none grid-cols-1 gap-0 p-0">
            {SKILLS.map((skill) => (
              <li
                key={skill.title}
                className="flex min-w-0 flex-col gap-1.5 border-b border-[#eceff3] py-5 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:gap-6"
              >
                <span className="shrink-0 text-[18px] leading-[1.4] font-semibold tracking-[-0.03em] break-keep text-[#1d1d1f] sm:w-[200px] sm:text-[20px]">
                  {skill.title}
                </span>
                <span className="min-w-0 text-[15px] leading-[1.7] font-medium break-keep text-[#4e5968] sm:text-base">
                  {skill.description}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {startHref && (
          <section className="mt-14 flex flex-col items-center gap-5 rounded-2xl bg-[#f2f4f6] px-6 py-10 text-center">
            <p className="m-0 text-[22px] leading-[1.3] font-semibold tracking-[-0.035em] text-balance break-keep text-[#1d1d1f] sm:text-[24px]">
              준비됐다면, 첫 문제부터 함께 풀어봐요.
            </p>
            <Link
              href={startHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#0063c1] px-5 py-3 text-[14px] font-semibold tracking-[-0.01em] text-white no-underline transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-[#0057ab] focus-visible:ring-2 focus-visible:ring-[#0063c1] focus-visible:ring-offset-2"
            >
              {audienceName} 문제 시작하기
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </section>
        )}

        <VibeCoachFaq
          faqs={getVibeCoachAudienceFaqs(audienceName)}
          className="mt-14 border-t border-[#eceff3] px-0 pt-12"
          titleClassName="m-0 text-[30px] leading-[1.18] font-medium tracking-[-0.055em] text-[#1d1d1f] sm:text-[36px]"
        />
      </div>
    </StudyScrollArea>
  );
}
