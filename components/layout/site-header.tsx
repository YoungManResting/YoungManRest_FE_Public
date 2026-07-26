"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type MenuItem = {
  label: string;
  /** Decorative menu items have no href. */
  href?: string;
};

const MENUS: MenuItem[] = [
  { label: "스터디", href: "/study" },
  { label: "도움말" },
];

const formatter = new Intl.DateTimeFormat("ko-KR", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** macOS 메뉴 바 형태의 공통 헤더. 모든 페이지에서 재사용한다. */
export function SiteHeader() {
  const pathname = usePathname();
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setClock(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-black/25 backdrop-blur-xl">
      <div className="grid h-8 grid-cols-[1fr_auto_1fr] items-center px-4 text-[12.5px] text-white/80">
        {/* 1. 로고 — 좌측 고정 */}
        <Link
          href="/"
          className="justify-self-start rounded px-1 font-semibold text-white transition-colors hover:bg-white/10"
        >
          쉬었음<span className="font-normal text-white/40">.com</span>
        </Link>

        {/* 2. 메뉴 — 가운데 */}
        <nav
          aria-label="메뉴 바"
          className="hidden items-center gap-1 justify-self-center sm:flex"
        >
          {MENUS.map((item) => {
            const active = item.href ? isActive(pathname, item.href) : false;
            const className = `rounded px-2 py-0.5 transition-colors hover:bg-white/10 ${
              active ? "font-semibold text-white" : ""
            }`;

            return item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className={className}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            ) : (
              <span key={item.label} className={className}>
                {item.label}
              </span>
            );
          })}
        </nav>

        {/* 3. 시계 — 우측 고정 */}
        <span
          suppressHydrationWarning
          className="col-start-3 justify-self-end tabular-nums text-white/90"
        >
          {clock ?? "7월 26일 (일) 오후 9:41"}
        </span>
      </div>
    </header>
  );
}
