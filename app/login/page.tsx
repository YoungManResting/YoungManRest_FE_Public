import type { Metadata } from "next";

import { GithubIcon } from "@/components/icons";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "로그인 — 쉬었음.com",
  description: "GitHub 계정으로 쉬었음.com에 로그인하세요.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader minimal />

      <main className="flex min-h-[calc(100dvh-6rem)] flex-1 items-start justify-center bg-code-bg px-5 py-8">
        <section className="w-full max-w-[392px] text-center">
          <h1 className="text-[30px] font-normal leading-9 text-code-fg">
            로그인 또는 회원가입
          </h1>
          <p className="mt-3 text-[16px] font-normal leading-6 text-code-dim">
            개발자 취준생을 위한 알고리즘 스터디 서비스
          </p>

          <button
            type="button"
            className="mt-7 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-0 bg-accent px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-accent-soft"
          >
            <GithubIcon className="size-5" />
            GitHub로 계속하기
          </button>
        </section>
      </main>

      <footer className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-t border-code-border bg-code-panel text-[14px] leading-5 text-code-faint">
        <span className="justify-self-end underline underline-offset-2">
          이용약관
        </span>
        <span className="px-6">|</span>
        <span className="justify-self-start underline underline-offset-2">
          개인정보처리방침
        </span>
      </footer>
    </div>
  );
}
