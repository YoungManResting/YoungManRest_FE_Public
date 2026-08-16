import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { NicknameForm } from "@/components/onboarding/nickname-form";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "닉네임 설정 — 쉬었음.com",
  description: "스터디에서 사용할 닉네임을 정해 주세요.",
};

export default async function WebviewNicknamePage({
  searchParams,
}: {
  searchParams: Promise<{ mobile?: string }>;
}) {
  const mobile = (await searchParams).mobile === "1";
  const user = await getSessionUser();

  if (user?.authenticated) redirect("/webview");
  if (!user?.registrationPending) redirect("/webview/login");

  return (
    <div className="webview-content flex flex-1 justify-center px-5 py-10">
      <section className="w-full max-w-[440px] text-center">
        <h1 className="text-[26px] font-normal leading-8">
          사용할 닉네임을 정해 주세요
        </h1>
        <NicknameForm mobile={mobile} completionHref="/webview" />
      </section>
    </div>
  );
}
