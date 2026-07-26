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
          className="rise relative flex flex-col justify-center gap-3 sm:flex-row"
          style={{ animationDelay: "120ms" }}
        >
          <PrimaryLink href="#start">스터디 시작하기</PrimaryLink>
          <GhostLink href="#features">기능 둘러보기</GhostLink>
        </div>
      </div>
    </section>
  );
}
