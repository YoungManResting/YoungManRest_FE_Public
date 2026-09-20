import type { Metadata } from "next";

import { VibeCoachAudienceSelect } from "@/components/vibe-coach/vibe-coach-audience-select";
import { VibeCoachFaq } from "@/components/vibe-coach/vibe-coach-faq";
import { VIBE_COACH_ROOT_FAQS } from "@/lib/vibe-coach/faqs";
import { getVibeCoachAudiences } from "@/lib/vibe-coach/server-api";

export const metadata: Metadata = {
  title: "바이브코치 : 전 국민 AI 역량 강화 프로젝트 - 쉬었음.com",
  description:
    "초·중·고등학생, 대학생, 직장인, 시니어를 위한 맞춤형 문제와 실전 코칭으로 AI 활용 역량을 키우는 전 국민 AI 역량 강화 프로젝트입니다.",
};

export default async function VibeCoachPage() {
  const audiences = (await getVibeCoachAudiences()) ?? [];

  return (
    <main className="flex-1 bg-white">
      <section>
        <div className="mx-auto w-full max-w-[1120px] px-6 pt-16 pb-14 text-center sm:pt-24 sm:pb-20">
          <h1 className="mx-auto m-0 max-w-[780px] text-[30px] leading-[1.18] font-semibold tracking-[-0.045em] text-balance break-keep text-[#111319] sm:text-[46px]">
            바이브코치 : 전 국민 AI 역량 강화 프로젝트
          </h1>

          <p className="mx-auto mt-5 mb-0 max-w-[620px] text-[19px] leading-[1.45] font-medium tracking-[-0.035em] text-balance break-keep text-[#26313f] sm:text-[24px]">
            AI를 잘 쓰는 법은,{" "}
            <span className="text-[#0063c1]">잘 묻는 법</span>에서 시작합니다.
          </p>

          <p className="mx-auto mt-5 mb-0 max-w-[620px] text-[19px] leading-[1.45] font-medium tracking-[-0.035em] text-balance break-keep text-[#26313f] sm:text-[24px]">
            초·중·고등학생부터 시니어까지, 각자의 생활·학습·업무 맥락에 맞춘 실전
            문제로 프롬프트를 직접 작성하며 AI 활용 능력을 키워보세요.
          </p>
        </div>
      </section>

      <section
        className="px-6 pb-20 sm:pb-24"
        aria-labelledby="vibe-coach-audience"
      >
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="border-t border-[#eceff3] pt-10 sm:pt-12">
            <h2
              id="vibe-coach-audience"
              className="m-0 text-[30px] leading-[1.18] font-medium tracking-[-0.055em] text-[#1d1d1f] sm:text-[36px]"
            >
              누구를 위한 코칭인가요?
            </h2>
            <p className="mt-2.5 mb-0 text-[15px] leading-[1.6] font-medium break-keep text-[#5c6471] sm:text-base">
              캐릭터를 선택하고, 맞춤형 문제를 만나보세요.
            </p>
          </div>

          <div className="mt-8 sm:mt-10">
            <VibeCoachAudienceSelect audiences={audiences} />
          </div>
        </div>
      </section>

      <VibeCoachFaq faqs={VIBE_COACH_ROOT_FAQS} />
    </main>
  );
}
