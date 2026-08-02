import { INTRO, SECTIONS } from "./sections";

/** 모바일에서는 가로 스크롤 칩으로 섹션 바로가기를 제공한다. */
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
