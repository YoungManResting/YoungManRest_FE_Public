import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { RepositoryOnboarding } from "@/components/onboarding/repository-onboarding";

export const metadata: Metadata = {
  title: "GitHub 저장소 연결 — 쉬었음.com",
  description: "GitHub 저장소를 연결하세요.",
  robots: {
    index: false,
    follow: false,
  },
};

type OnboardingRepositoryPageProps = {
  searchParams: Promise<{ nickname?: string; error?: string }>;
};

export default async function OnboardingRepositoryPage({
  searchParams,
}: OnboardingRepositoryPageProps) {
  const { nickname, error } = await searchParams;
  const errorMessage =
    error === "github-installation"
      ? "저장소를 하나만 선택한 뒤 다시 설치해 주세요."
      : undefined;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader minimal />

      <main className="flex flex-1 justify-center bg-code-bg px-5 py-10">
        <section className="w-full max-w-[560px]">
          <h1 className="text-[26px] font-normal leading-8 text-code-fg">
            GitHub 저장소 연결
          </h1>

          <RepositoryOnboarding
            nickname={nickname ?? null}
            errorMessage={errorMessage}
          />
        </section>
      </main>
    </div>
  );
}
