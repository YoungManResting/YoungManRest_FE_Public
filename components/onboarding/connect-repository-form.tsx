"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { completeOnboarding } from "@/lib/api";

type ConnectRepositoryFormProps = {
  nickname: string | null;
  errorMessage?: string;
};

export function ConnectRepositoryForm({
  nickname,
  errorMessage,
}: ConnectRepositoryFormProps) {
  const router = useRouter();
  const [error, setError] = useState(errorMessage ?? "");
  const [submitting, setSubmitting] = useState(false);

  const startInstallation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nickname) {
      router.replace("/onboarding/nickname");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const onboarding = await completeOnboarding({ nickname });
      window.location.assign(onboarding.installationUrl);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "GitHub App 설치를 시작하지 못했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={startInstallation} className="mt-8">
      <p className="text-[14px] leading-6 text-code-faint">
        GitHub App 설치 화면에서 연결할 저장소 하나를 선택해 주세요.
      </p>

      {error && (
        <p role="alert" className="mt-3 text-[12.5px] text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className={`mt-7 flex h-[52px] w-full items-center justify-center rounded-full px-6 text-[15px] font-semibold text-white transition-colors duration-200 ease-out ${
          submitting ? "bg-accent/40" : "bg-accent hover:bg-accent-soft"
        }`}
      >
        {submitting ? "이동 중" : "GitHub App 설치"}
      </button>
    </form>
  );
}
