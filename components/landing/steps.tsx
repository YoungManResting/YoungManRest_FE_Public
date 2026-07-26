import { Reveal } from "./reveal";
import { SectionHeading } from "./ui";

const STEPS = [
  {
    no: "01",
    title: "스터디를 만들고 초대합니다",
    body: "요일과 시간, 목표 유형만 정하면 끝. 초대 링크 하나로 스터디원이 모입니다.",
    code: "npx create-study 쉬었음",
  },
  {
    no: "02",
    title: "매일 풀고 PR을 올립니다",
    body: "오늘의 문제가 도착하면 풀이를 커밋합니다. 못 푼 문제는 복습 큐로 넘어갑니다.",
    code: "git push origin day-21",
  },
  {
    no: "03",
    title: "서로 리뷰하고 회고합니다",
    body: "리뷰 코멘트로 다른 접근을 배우고, 주말엔 한 주를 정리합니다.",
    code: "study review --weekly",
  },
];

export function Steps() {
  return (
    <section
      id="steps"
      className="scroll-mt-16 border-t border-white/5 px-4 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHeading
            label="// 사용 흐름"
            title="세 단계면 이번 주부터 돌아갑니다"
            align="center"
          />
        </Reveal>

        <ol className="relative mt-14 grid gap-4 lg:grid-cols-3">
          <span
            aria-hidden="true"
            className="absolute left-0 right-0 top-[46px] hidden border-t border-dashed border-white/10 lg:block"
          />
          {STEPS.map((step, i) => (
            <li key={step.no} className="relative">
              <Reveal delay={i * 100} className="h-full">
                <div className="h-full rounded-xl border border-white/[0.07] bg-desk-soft/80 p-6 backdrop-blur">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-white/[0.06] font-mono text-[13px] font-semibold text-accent-soft ring-1 ring-inset ring-white/10">
                    {step.no}
                  </span>
                  <h3 className="mt-5 text-[16.5px] font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-white/55">
                    {step.body}
                  </p>
                  <p className="mt-5 rounded-lg border border-white/[0.06] bg-black/40 px-3 py-2 font-mono text-[11.5px] text-code-dim">
                    <span className="text-syn-comment">$ </span>
                    {step.code}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
