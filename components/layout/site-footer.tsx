import { BranchIcon, GithubIcon, TerminalIcon } from "@/components/icons";

const COLUMNS = [
  {
    title: "제품",
    links: ["기능", "일정 관리", "코드 리뷰", "회고 노트"],
  },
  {
    title: "스터디",
    links: ["스터디 찾기", "모집 공고", "운영 가이드", "문제 큐레이션"],
  },
  {
    title: "리소스",
    links: ["시작하기", "변경 로그", "자주 묻는 질문", "문의하기"],
  },
];

/** 사이트 공통 푸터. */
export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-code-panel">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="flex items-center gap-2 text-[15px] font-semibold text-white">
            <TerminalIcon className="size-4 text-accent-soft" />
            쉬었음<span className="text-white/40">.com</span>
          </p>
          <p className="mt-3 max-w-xs text-[13.5px] leading-relaxed text-white/45">
            개발자 취준생을 위한 알고리즘·코딩테스트 스터디 스페이스. 문제, 일정,
            리뷰를 한곳에서.
          </p>
          <a
            href="#start"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12.5px] text-white/70 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <GithubIcon className="size-3.5" />
            GitHub으로 시작하기
          </a>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-code-faint">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link}>
                  <a
                    href="#start"
                    className="text-[13.5px] text-white/55 transition-colors hover:text-white"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* VS Code status bar styled bottom row */}
      <div className="border-t border-code-border">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2.5 font-mono text-[11.5px] text-code-faint">
          <span className="flex items-center gap-1.5">
            <BranchIcon className="size-3.5" />
            main
          </span>
          <span>© 2026 쉬었음.com</span>
          <span className="ml-auto">UTF-8</span>
          <span>LF</span>
          <span className="text-white/50">made in Seoul ☕</span>
        </div>
      </div>
    </footer>
  );
}
