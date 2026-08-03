"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { ConnectRepositoryForm } from "@/components/onboarding/connect-repository-form";
import { useAuth } from "@/lib/auth";

export function RepositoryOnboarding({
  nickname,
  errorMessage,
}: {
  nickname: string | null;
  errorMessage?: string;
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user?.authenticated) {
      router.replace("/login");
      return;
    }

    if (!loading && user?.onboardingCompleted) {
      router.replace("/study");
    }
  }, [loading, router, user]);

  if (loading || !user?.authenticated || user.onboardingCompleted) {
    return null;
  }

  return (
    <ConnectRepositoryForm nickname={nickname} errorMessage={errorMessage} />
  );
}
