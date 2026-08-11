"use client";

import { GithubIcon } from "@/components/icons";

/** GitHub OAuth 로그인 시작. 백엔드 authorization 엔드포인트로 이동한다. */
export function GithubLoginButton({
  mobileAuthQuery,
}: {
  mobileAuthQuery?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        window.location.assign(
          mobileAuthQuery
            ? `/api/mobile/auth/oauth2/authorization/github?${mobileAuthQuery}`
            : "/oauth2/authorization/github",
        );
      }}
      className="mt-7 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-0 bg-accent px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-accent-soft"
    >
      <GithubIcon className="size-5" />
      GitHub로 계속하기
    </button>
  );
}
