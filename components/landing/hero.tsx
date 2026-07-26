import { SiteHeader } from "@/components/layout/site-header";
import { Dock } from "./dock";
import { Editor } from "./editor";
import { TerminalPanel } from "./terminal";
import { ActivityBar, Explorer, StatusBar, TitleBar } from "./window-chrome";
import { GhostLink, PrimaryLink } from "./ui";

export function Hero() {
  return (
    <section className="desktop grain relative isolate overflow-hidden">
      <SiteHeader />

      <div className="relative mx-auto w-full max-w-[1180px] px-4 pt-8 sm:pt-12">
        <div className="rise mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-[12.5px] text-white/70 backdrop-blur">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-1.5 animate-ping rounded-full bg-[#28c840]/70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[#28c840]" />
            </span>
            2026 하반기 코딩테스트 시즌 · 스터디 모집 중
          </span>
        </div>

        {/* IDE window */}
        <div
          className="rise window-shadow overflow-hidden rounded-xl border border-white/[0.08] bg-code-bg/95 backdrop-blur-xl"
          style={{ animationDelay: "80ms" }}
        >
          <TitleBar title="쉬었음.ts — 쉬었음-스터디" />
          <div className="flex h-[560px] sm:h-[620px]">
            <ActivityBar />
            <Explorer />
            <div className="flex min-w-0 flex-1 flex-col">
              <Editor />
              <TerminalPanel />
            </div>
          </div>
          <StatusBar />
        </div>

        {/* calls to action */}
        <div
          className="rise mt-9 flex flex-col items-center gap-4"
          style={{ animationDelay: "180ms" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <PrimaryLink href="#start">스터디 시작하기</PrimaryLink>
            <GhostLink href="#features">기능 둘러보기</GhostLink>
          </div>
          <p className="text-center text-[12.5px] text-white/45">
            가입 없이 데모 스터디를 둘러볼 수 있어요 · 매주 월 · 수 · 금 21:00
          </p>
        </div>

        <nav
          aria-label="섹션 바로가기"
          className="rise mt-10 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 font-mono text-[12px] text-white/40"
          style={{ animationDelay: "240ms" }}
        >
          {[
            { href: "#features", label: "기능" },
            { href: "#schedule", label: "일정 관리" },
            { href: "#review", label: "코드 리뷰" },
            { href: "#steps", label: "사용 흐름" },
            { href: "#start", label: "시작하기" },
          ].map((item, i) => (
            <span key={item.href} className="flex items-center gap-1">
              {i > 0 && <span className="text-white/20">/</span>}
              <a
                href={item.href}
                className="rounded px-2 py-1 transition-colors hover:bg-white/10 hover:text-white/80"
              >
                {item.label}
              </a>
            </span>
          ))}
        </nav>
      </div>

      <div className="mt-12">
        <Dock />
      </div>
    </section>
  );
}
