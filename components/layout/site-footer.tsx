type FooterSection = {
  title: string;
  links: string[];
};

const SECTIONS: FooterSection[] = [
  {
    title: "서비스",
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
  {
    title: "문의",
    links: ["서비스 문의", "제휴 문의"],
  },
];

/** 사이트 공통 푸터. */
export function SiteFooter() {
  return (
    <footer
      aria-label="사이트 푸터"
      className="shrink-0 overflow-x-hidden bg-white px-6 pb-8 pt-10 text-[13px] leading-[1.7] text-[rgba(0,12,30,0.8)] [overflow-x:clip] max-[480px]:px-5 max-[480px]:pb-6 max-[480px]:pt-8"
    >
      <div className="mx-auto flex w-full max-w-[1080px] min-w-0 flex-col gap-7">
        <nav
          aria-label="사이트 주요 정보"
          className="grid grid-cols-4 gap-6 max-[800px]:grid-cols-2 max-[800px]:gap-x-6 max-[800px]:gap-y-7 max-[480px]:gap-x-4 max-[480px]:gap-y-6"
        >
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="flex flex-col gap-3"
            >
              <h2 className="m-0 text-[13px] font-bold leading-none text-[rgba(0,12,30,0.8)]">
                {section.title}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {section.links.map((link) => (
                  <li key={link}>
                    <Link
                      href="/"
                      className="text-[13px] text-[rgba(3,24,50,0.46)] no-underline transition-colors hover:text-[rgba(0,12,30,0.7)] max-[480px]:flex max-[480px]:min-h-8 max-[480px]:items-center"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="flex flex-col gap-1 border-t border-[#f2f3f4] pt-5">
          <p className="m-0 text-[13px] font-bold text-[rgba(0,12,30,0.6)]">
            쉬었음.com
          </p>
          <p className="m-0 text-xs leading-[1.6] text-[rgba(3,24,50,0.36)]">
            개발자 취준생을 위한 알고리즘·코딩테스트 스터디 스페이스
          </p>
          <p className="m-0 text-xs leading-[1.6] text-[rgba(3,24,50,0.36)]">
            호스팅 서비스 제공자:
          </p>
          <ul className="m-0 list-disc pl-4 text-xs leading-[1.6] text-[rgba(3,24,50,0.36)]">
            <li>Amazon Web Services(AWS)</li>
            <li>Oracle Cloud Infrastructure(OCI)</li>
            <li>Cloudflare</li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 max-[480px]:flex-col max-[480px]:items-start max-[480px]:gap-2">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xs text-[rgba(3,24,50,0.46)] no-underline transition-colors hover:text-[rgba(0,12,30,0.7)]"
            >
              이용약관
            </Link>
            <Link
              href="/"
              className="text-xs text-[rgba(0,12,30,0.8)] no-underline transition-colors hover:text-[rgba(0,12,30,0.7)]"
            >
              <strong>개인정보처리방침</strong>
            </Link>
          </div>
          <p className="m-0 text-xs text-[rgba(3,24,50,0.36)]">
            © {new Date().getFullYear()} 쉬었음.com. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
import Link from "next/link";
