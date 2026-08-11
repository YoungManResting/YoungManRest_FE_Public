import type { Metadata } from "next";

import { LoginContent } from "@/components/auth/login-content";

export const metadata: Metadata = {
  title: "로그인 — 쉬었음.com",
  description: "GitHub 계정으로 쉬었음.com에 로그인하세요.",
};

export default async function WebviewLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const state = typeof params.state === "string" ? params.state : null;
  const codeChallenge =
    typeof params.code_challenge === "string" ? params.code_challenge : null;
  const redirectUri =
    typeof params.redirect_uri === "string" ? params.redirect_uri : null;
  const mobileAuthQuery =
    state && codeChallenge && redirectUri
      ? new URLSearchParams({
          state,
          code_challenge: codeChallenge,
          redirect_uri: redirectUri,
        }).toString()
      : undefined;

  return <LoginContent mobileAuthQuery={mobileAuthQuery} />;
}
