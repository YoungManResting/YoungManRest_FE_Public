"use client";

import { GithubIcon } from "@/components/icons";

/**
 * GitHub 로그인 CTA. 실제 OAuth 없이 목업 로그인 플래그만 세운 뒤
 * 온보딩 첫 단계(닉네임 설정)로 이동한다.
 */
export function GithubLoginButton() {
  return (
    <button
      type="button"
      onClick={() => {
        window.location.assign("/api/auth/github");
      }}
      className="mt-7 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-0 bg-accent px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-accent-soft"
    >
      <GithubIcon className="size-5" />
      GitHub로 계속하기
    </button>
  );
}
