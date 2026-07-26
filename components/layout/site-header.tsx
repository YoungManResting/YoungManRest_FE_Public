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

/**
 * 시계는 사용자의 로컬 시각·타임존이 필요하므로 마운트 이후에만 값을 채운다.
 * 서버와 클라이언트의 첫 렌더가 모두 빈 문자열이라 하이드레이션 불일치가 없고,
 * `min-w`로 자리를 미리 잡아 값이 들어올 때 레이아웃이 밀리지 않는다.
 */
function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer = 0;

    const tick = () => {
      setNow(new Date());
      // 다음 "분" 경계에 맞춰 갱신 — 표시가 밀리지 않고 렌더 횟수도 최소가 된다
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };

    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <time
      dateTime={now?.toISOString()}
      className="col-start-3 inline-block min-w-[9.25rem] justify-self-end text-right tabular-nums text-white/90"
    >
      {now ? formatter.format(now) : ""}
    </time>
  );
}

/** macOS 메뉴 바 형태의 공통 헤더. 모든 페이지에서 재사용한다. */
export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-black/25 backdrop-blur-xl">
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
        <Clock />
      </div>
    </header>
  );
}
