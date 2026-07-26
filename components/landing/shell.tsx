"use client";

import { useEffect, useState } from "react";

import { MobileSectionNav, SectionExplorer } from "./section-nav";
import { INTRO, SECTION_IDS, sectionLabel } from "./sections";
import { StatusBar } from "./window-chrome";

/**
 * 스크롤 위치로 현재 섹션을 찾는다.
 *
 * 데스크톱에서는 `pane`이 스크롤 컨테이너이고 모바일에서는 문서 전체가
 * 스크롤된다. 두 경우를 하나의 코드로 다루기 위해 IntersectionObserver의
 * root 대신, "보이는 영역의 위쪽 35% 지점"을 기준선으로 두고 그 선을 지난
 * 마지막 섹션을 활성으로 삼는다.
 */
function useActiveSection(pane: HTMLElement | null) {
  const [activeId, setActiveId] = useState<string>(INTRO.id);

  useEffect(() => {
    if (!pane) return;

    let frame = 0;

    const measure = () => {
      frame = 0;

      const paneTop = pane.getBoundingClientRect().top;
      // 모바일에서는 pane 높이가 곧 문서 높이라 뷰포트로 잘라 쓴다
      const visible = Math.min(pane.clientHeight, window.innerHeight);
      const line = paneTop + visible * 0.35;

      let current: string = INTRO.id;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    pane.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      pane.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pane]);

  return activeId;
}

/**
 * 랜딩 페이지를 편집기 창처럼 감싸는 셸. 좌측 탐색기가 섹션 목록이고,
 * 편집기 영역(children)이 실제 랜딩 콘텐츠를 스크롤한다.
 *
 * 데스크톱: 창 높이에 맞춰 편집기 영역만 내부 스크롤.
 * 모바일: 탐색기를 숨기고 일반 문서 스크롤로 되돌린다(중첩 스크롤 회피).
 */
export function LandingShell({ children }: { children: React.ReactNode }) {
  const [pane, setPane] = useState<HTMLDivElement | null>(null);
  const activeId = useActiveSection(pane);

  return (
    <div className="flex flex-col bg-desk md:h-[calc(100dvh-2rem)] md:min-h-[560px] md:shrink-0 md:overflow-hidden">
      <div className="flex min-h-0 flex-1">
        <SectionExplorer activeId={activeId} />

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileSectionNav activeId={activeId} />

          <div
            ref={setPane}
            tabIndex={-1}
            className="thin-scroll min-h-0 flex-1 motion-safe:scroll-smooth md:overflow-y-auto"
          >
            {children}
          </div>
        </div>
      </div>

      <StatusBar section={sectionLabel(activeId)} />
    </div>
  );
}
