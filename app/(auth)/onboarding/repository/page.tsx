import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ConnectRepositoryForm } from "@/components/onboarding/connect-repository-form";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "GitHub 저장소 연결 — 쉬었음.com",
  description: "GitHub 저장소를 연결하세요.",
};

type OnboardingRepositoryPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function OnboardingRepositoryPage({
  searchParams,
}: OnboardingRepositoryPageProps) {
  const { error } = await searchParams;
  const user = await getSessionUser();

  if (user?.registrationPending) redirect("/onboarding/nickname");
  if (!user?.authenticated) redirect("/login");
  if (user.onboardingCompleted) redirect("/study");

  const errorMessage =
    error === "github-installation"
      ? "저장소를 하나만 선택한 뒤 다시 설치해 주세요."
      : undefined;

  return (
    <div className="flex flex-1 justify-center px-5 py-10">
      <section className="w-full max-w-[560px]">
        <h1 className="text-[26px] font-normal leading-8">GitHub 저장소 연결</h1>

        <ConnectRepositoryForm errorMessage={errorMessage} />
      </section>
    </div>
  );
}
