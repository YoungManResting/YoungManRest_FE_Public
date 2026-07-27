import type { Metadata } from "next";
import Link from "next/link";
import { Github } from "lucide-react";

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
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#0f172a]">
      <header className="sticky top-0 z-40 flex h-[52px] min-h-[52px] w-full items-center bg-white/85 px-4 backdrop-blur-[8px]">
        <Link
          href="/"
          aria-label="쉬었음.com 홈으로 이동"
          className="flex h-10 items-center text-[18px] font-bold leading-5 text-[rgba(26,31,41,0.89)]"
        >
          쉬었음<span className="font-normal text-[#94a3b8]">.com</span>
        </Link>
      </header>

      <main className="flex min-h-[calc(100dvh-108px)] flex-1 items-start justify-center bg-white px-5 py-8">
        <section className="w-full max-w-[392px] text-center">
          <h1 className="text-[30px] font-normal leading-9 text-[#0f172a]">
            로그인 또는 회원가입
          </h1>
          <p className="mt-3 text-[16px] font-normal leading-6 text-[#475569]">
            개발자 취준생을 위한 알고리즘 스터디 서비스
          </p>

          <button
            type="button"
            className="mt-7 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-0 bg-[#3182f6] px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-[#1b64da]"
          >
            <Github
              aria-hidden="true"
              className="size-5"
              fill="currentColor"
              strokeWidth={1.8}
            />
            GitHub로 계속하기
          </button>
        </section>
      </main>

      <footer className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center bg-white text-[14px] leading-5 text-[rgba(26,31,41,0.62)]">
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
