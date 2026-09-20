import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/site-footer";
import { VibeCoachAudienceSelect } from "@/components/vibe-coach/vibe-coach-audience-select";
import { getVibeCoachAudiences } from "@/lib/vibe-coach/server-api";

export const metadata: Metadata = {
  title: "바이브코치 : 전 국민 AI 역량 강화 프로젝트 - 쉬었음.com",
  description:
    "초·중·고등학생, 대학생, 직장인, 시니어를 위한 맞춤형 문제와 실전 코칭으로 AI 활용 역량을 키우는 전 국민 AI 역량 강화 프로젝트입니다.",
};

export default async function VibeCoachPage() {
  const audiences = await getVibeCoachAudiences();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <main className="flex-1 bg-white px-5 py-8 sm:px-12 sm:py-12">
        <div>
          <h1 className="m-0 text-3xl font-bold tracking-[-0.03em] text-[#1a1f29]">
            바이브코치
          </h1>
          <p className="mt-2 mb-0 text-base text-[#5c6471]">
            전 국민 AI 역량 강화 프로젝트
          </p>
        </div>

        <section className="mt-8 sm:mt-10" aria-labelledby="vibe-coach-audience">
          <h2
            id="vibe-coach-audience"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[#1a1f29]"
          >
            누구를 위한 코칭인가요?
          </h2>
          <p className="mt-1 mb-5 text-sm text-[#5c6471]">
            대상을 선택하면 맞춤형 문제로 바로 시작합니다.
          </p>
          <VibeCoachAudienceSelect audiences={audiences ?? []} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
