import { Editor } from "./editor";
import { TerminalPanel } from "./terminal";
import { GhostLink, PrimaryLink } from "./ui";

/**
 * 편집기 영역의 첫 화면. 셸이 이미 창 크롬(탐색기·상태 바)을 그리므로
 * 여기서는 편집기 본문과 터미널, 그리고 CTA만 담는다.
 */
export function Hero() {
  return (
    <section id="intro" className="scroll-mt-0">
      {/* 편집기 본문 — 탭·브레드크럼·미니맵은 Editor가 직접 그린다 */}
      <div className="rise flex h-[380px] flex-col border-b border-code-border sm:h-[440px]">
        <Editor />
      </div>

      <TerminalPanel />

      {/* calls to action */}
      <div className="grain relative isolate border-t border-code-border px-4 py-12 sm:py-16">
        <div
          className="rise relative mx-auto flex max-w-3xl flex-col items-center gap-4"
          style={{ animationDelay: "120ms" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <PrimaryLink href="#start">스터디 시작하기</PrimaryLink>
            <GhostLink href="#features">기능 둘러보기</GhostLink>
          </div>
          <p className="text-center text-[12.5px] text-white/45">
            가입 없이 데모 스터디를 둘러볼 수 있어요 · 매주 월 · 수 · 금 21:00
          </p>
        </div>
      </div>
    </section>
  );
}
