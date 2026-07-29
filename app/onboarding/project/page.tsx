import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { CreateProjectForm } from "@/components/onboarding/create-project-form";

export const metadata: Metadata = {
  title: "새 프로젝트 만들기 — 쉬었음.com",
  description: "스터디 프로젝트 이름과 저장소 공개 범위를 설정하세요.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OnboardingProjectPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader minimal />

      <main className="flex flex-1 justify-center bg-code-bg px-5 py-10">
        <section className="w-full max-w-[560px]">
          <h1 className="text-[26px] font-normal leading-8 text-code-fg">
            새 프로젝트 만들기
          </h1>
          <p className="mt-2 text-[14px] leading-6 text-code-dim">
            프로젝트는 스터디의 코드 저장소입니다. 문제 풀이와 리뷰가 이곳에
            쌓입니다.
          </p>

          <CreateProjectForm />
        </section>
      </main>
    </div>
  );
}
