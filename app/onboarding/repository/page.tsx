import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { CreateRepositoryForm } from "@/components/onboarding/create-repository-form";

export const metadata: Metadata = {
  title: "새 저장소 만들기 — 쉬었음.com",
  description: "스터디 저장소 이름과 공개 범위를 설정하세요.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OnboardingRepositoryPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader minimal />

      <main className="flex flex-1 justify-center bg-code-bg px-5 py-10">
        <section className="w-full max-w-[560px]">
          <h1 className="text-[26px] font-normal leading-8 text-code-fg">
            새 저장소 만들기
          </h1>

          <CreateRepositoryForm />
        </section>
      </main>
    </div>
  );
}
