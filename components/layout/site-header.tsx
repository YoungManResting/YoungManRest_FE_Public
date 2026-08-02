"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bell, UserRound } from "lucide-react";

import { useMockAuth } from "@/lib/mock-auth";

type MenuItem = {
  label: string;
  href: string;
};

const MENUS: MenuItem[] = [
  { label: "스터디", href: "/study" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** macOS 메뉴 바 형태의 공통 헤더. 모든 페이지에서 재사용한다. */
export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  const pathname = usePathname();
  const { loggedIn, logIn } = useMockAuth();

  return (
    <header className="sticky top-0 z-40 min-h-[52px] w-full bg-white/85 shadow-none backdrop-blur-[8px] [font-synthesis:auto]">
      <div className="grid h-[52px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 text-[12.5px] text-[rgba(26,31,41,0.78)]">
        {/* 1. 로고 — 좌측 고정 */}
        <Link
          href="/"
          aria-label="쉬었음.com 홈으로 이동"
          className="inline-flex items-center gap-1.5 justify-self-start rounded px-1 text-[18px] font-semibold leading-5 text-[rgba(26,31,41,0.89)] transition-colors hover:bg-slate-100"
        >
          <Image
            src="/images/brand/rested-header-logo.svg"
            alt=""
            aria-hidden="true"
            width={32}
            height={32}
            className="size-[18px] shrink-0 rounded-[4.5px]"
          />
          <span>
            쉬었음<span className="font-normal text-slate-400">.com</span>
          </span>
        </Link>

        {/* 2. 메뉴 — 로고 옆 좌측 정렬 */}
        {!minimal && (
          <nav
            aria-label="메뉴 바"
            className="hidden items-center gap-1 justify-self-start sm:flex"
          >
            {MENUS.map((item) => {
              const active = isActive(pathname, item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`rounded px-2 py-0.5 transition-colors hover:bg-slate-100 hover:text-[rgba(26,31,41,0.89)] ${
                    active ? "font-semibold text-[rgba(26,31,41,0.89)]" : ""
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* 3. 로그인 CTA — 우측 고정. 목업이므로 클릭 시 프로필 아이콘으로 전환된다. */}
        {!minimal &&
          (loggedIn ? (
            <div className="col-start-3 flex items-center gap-3">
              {/* 알림 — 목업 단계라 동작 없이 버튼만 배치 */}
              <button
                type="button"
                aria-label="알림"
                title="알림"
                className="flex items-center text-[rgba(26,31,41,0.78)] transition-colors hover:text-[rgba(26,31,41,0.92)]"
              >
                <Bell className="size-[22px]" aria-hidden />
              </button>

              <Link
                href="/mypage"
                aria-label="마이페이지"
                title="마이페이지"
                className="flex items-center text-[rgba(26,31,41,0.78)] transition-colors hover:text-[rgba(26,31,41,0.92)]"
              >
                <UserRound className="size-[22px]" aria-hidden />
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={logIn}
              className="col-start-3 flex h-7 items-center justify-center rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft"
            >
              로그인
            </button>
          ))}
      </div>
    </header>
  );
}
