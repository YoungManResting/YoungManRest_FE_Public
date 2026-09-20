import Link from "next/link";

import { getBusinessTodayKey } from "@/lib/business-time";

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

type FooterSection = {
  title: string;
  links: FooterLink[];
};

const SECTIONS: FooterSection[] = [
  {
    title: "서비스",
    links: [
      { label: "스터디", href: "/study" },
      { label: "바이브코치", href: "/vibe-coach" },
      { label: "AI 역량검사", href: "/ai-%EC%97%AD%EB%9F%89%EA%B2%80%EC%82%AC" },
      { label: "Todo", href: "/todolist" },
      { label: "만다라트", href: "/mandalart" },
      { label: "커뮤니티", href: "/community" },
    ],
  },
  {
    title: "정보",
    links: [
      { label: "What Is", href: "/what-is" },
      { label: "문의하기", href: "/form/support" },
      { label: "사이트맵", href: "/sitemap.xml" },
    ],
  },
  {
    title: "기여",
    links: [
      {
        label: "김원석",
        href: "https://github.com/dnjstjt1297",
        external: true,
      },
      {
        label: "박미르",
        href: "https://github.com/NIGHTPURI",
        external: true,
      },
      {
        label: "정지혁",
        href: "https://github.com/jihyukboin",
        external: true,
      },
    ],
  },
];

/** 사이트 공통 푸터. */
export function SiteFooter({ dark = false }: { dark?: boolean }) {
  return (
    <footer
      aria-label="사이트 푸터"
      className={`shrink-0 overflow-x-hidden px-6 pb-8 pt-10 text-[15px] leading-[1.7] [overflow-x:clip] max-[480px]:px-5 max-[480px]:pb-6 max-[480px]:pt-8 ${
        dark
          ? "border-t border-white/10 bg-[#03050a] text-white/70"
          : "bg-white text-[rgba(0,12,30,0.8)]"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[900px] min-w-0 flex-col gap-7 text-left">
        <nav
          aria-label="사이트 주요 정보"
          className="grid grid-cols-3 gap-6 max-[800px]:grid-cols-2 max-[800px]:gap-x-6 max-[800px]:gap-y-7 max-[480px]:gap-x-4 max-[480px]:gap-y-6"
        >
          {SECTIONS.map((section) => (
            <section
              key={section.title}
              className="flex flex-col items-start gap-3"
            >
              <h2
                className={`m-0 text-[16px] font-bold leading-none ${
                  dark ? "text-white/80" : "text-[rgba(0,12,30,0.8)]"
                }`}
              >
                {section.title}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className={`text-[15px] no-underline transition-colors max-[480px]:flex max-[480px]:min-h-8 max-[480px]:items-center ${
                        dark
                          ? "text-white/42 hover:text-white/75"
                          : "text-[rgba(3,24,50,0.46)] hover:text-[rgba(0,12,30,0.7)]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="flex items-end justify-between gap-8 pt-6 text-left max-[640px]:flex-col max-[640px]:items-start">
          <div className="flex flex-col items-start gap-1">
            <p className={`m-0 text-[15px] font-bold ${dark ? "text-white/65" : "text-[rgba(0,12,30,0.6)]"}`}>
              쉬었음.com
            </p>
            <p className={`m-0 text-[15px] leading-[1.6] ${dark ? "text-white/36" : "text-[rgba(3,24,50,0.36)]"}`}>
              개발자 취준생을 위한 알고리즘·코딩테스트 스터디 스페이스
            </p>
            <p className={`m-0 text-[15px] leading-[1.6] ${dark ? "text-white/36" : "text-[rgba(3,24,50,0.36)]"}`}>
              호스팅 서비스 제공자:
            </p>
            <ul className={`m-0 list-disc pl-4 text-[15px] leading-[1.6] ${dark ? "text-white/36" : "text-[rgba(3,24,50,0.36)]"}`}>
              <li>Amazon Web Services</li>
              <li>Oracle Cloud Infrastructure</li>
              <li>Cloudflare</li>
            </ul>
          </div>
          <div className="flex flex-col items-start gap-3">
            <div className="flex items-center gap-4">
              <Link
                href="/terms"
                className={`text-[15px] no-underline transition-colors ${dark ? "text-white/42 hover:text-white/75" : "text-[rgba(3,24,50,0.46)] hover:text-[rgba(0,12,30,0.7)]"}`}
              >
                서비스 이용약관
              </Link>
              <Link
                href="/privacy"
                className={`text-[15px] no-underline transition-colors ${dark ? "text-white/75 hover:text-white" : "text-[rgba(0,12,30,0.8)] hover:text-[rgba(0,12,30,0.7)]"}`}
              >
                <strong>개인정보처리방침</strong>
              </Link>
            </div>
            <p className={`m-0 text-[15px] ${dark ? "text-white/36" : "text-[rgba(3,24,50,0.36)]"}`}>
              © {getBusinessTodayKey().slice(0, 4)} 쉬었음.com. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
