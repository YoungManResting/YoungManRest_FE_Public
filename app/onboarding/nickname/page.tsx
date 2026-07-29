import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { NicknameForm } from "@/components/onboarding/nickname-form";

export const metadata: Metadata = {
  title: "닉네임 설정 — 쉬었음.com",
  description: "스터디에서 사용할 닉네임을 정하세요.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OnboardingNicknamePage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader minimal />

      <main className="flex flex-1 justify-center bg-code-bg px-5 py-10">
        <section className="w-full max-w-[440px] text-center">
          <h1 className="text-[26px] font-normal leading-8 text-code-fg">
            사용할 닉네임을 정해 주세요
          </h1>
          <NicknameForm />
        </section>
      </main>
    </div>
  );
}
