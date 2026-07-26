import { CheckIcon, ChevronIcon } from "@/components/icons";

import { INTRO, SECTIONS } from "./sections";

/**
 * 편집기 좌측 탐색기. 스터디 페이지의 탐색기와 같은 형태지만, 파일 대신
 * 랜딩 섹션을 나열하고 앵커 링크로 이동한다(자바스크립트 없이도 동작).
 */
export function SectionExplorer({ activeId }: { activeId: string }) {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-code-border bg-code-panel md:flex lg:w-60">
      <div className="flex h-9 shrink-0 items-center justify-between px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-code-dim">
        탐색기
        <span aria-hidden="true" className="text-code-faint">
          ···
        </span>
      </div>

      <nav
        aria-label="섹션 바로가기"
        className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2"
      >
        <a
          href={`#${INTRO.id}`}
          aria-current={activeId === INTRO.id ? "true" : undefined}
          className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
            activeId === INTRO.id
              ? "bg-white/[0.08] text-code-fg"
              : "text-code-fg hover:bg-code-hover/60"
          }`}
        >
          <ChevronIcon className="size-3 shrink-0 rotate-90 text-code-faint" />
          <span className="truncate">{INTRO.label}</span>
        </a>

        {SECTIONS.map(({ id, label, icon: Icon }) => {
          const active = id === activeId;

          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active ? "true" : undefined}
              className={`flex items-center gap-2 py-[3px] pl-[22px] pr-2 text-[12.5px] transition-colors ${
                active
                  ? "bg-white/[0.08] text-code-fg"
                  : "text-code-dim hover:bg-code-hover/60 hover:text-code-fg"
              }`}
            >
              <Icon
                className={`size-4 shrink-0 ${
                  active ? "text-accent-soft" : "text-code-faint"
                }`}
              />
              <span className="truncate">{label}</span>
            </a>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-code-border px-4 py-2.5 text-[11px] text-code-faint">
        <span className="flex items-center gap-1.5">
          <CheckIcon className="size-3.5 text-[#73c991]" />
          오늘 커밋 4개 · 리뷰 2건
        </span>
      </div>
    </aside>
  );
}

/** 탐색기는 데스크톱 전용이라, 모바일에서는 가로 스크롤 칩으로 대체한다. */
export function MobileSectionNav({ activeId }: { activeId: string }) {
  return (
    <nav
      aria-label="섹션 바로가기"
      className="thin-scroll sticky top-8 z-30 flex shrink-0 gap-1.5 overflow-x-auto border-b border-code-border bg-code-panel px-2 py-1.5 md:hidden"
    >
      {[INTRO, ...SECTIONS].map(({ id, label }) => {
        const active = id === activeId;

        return (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active ? "true" : undefined}
            className={`shrink-0 rounded-md border px-2 py-1 text-[11.5px] transition-colors ${
              active
                ? "border-accent/60 bg-accent/15 text-code-fg"
                : "border-code-border text-code-dim"
            }`}
          >
            {label}
          </a>
        );
      })}
    </nav>
  );
}
