import Link from "next/link";
import Image from "next/image";
import { Bell, UserRound } from "lucide-react";

import { getSessionUser } from "@/lib/session";

type MenuItem = {
  label: string;
  href: string;
};

const MENUS: MenuItem[] = [
  { label: "스터디", href: "/study" },
  { label: "커뮤니티", href: "/community" },
  { label: "포트폴리오", href: "/portfolio" },
];

/** macOS 메뉴 바 형태의 공통 헤더. (site) 그룹 레이아웃과 인증 페이지에서 사용한다. */
export async function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  const user = minimal ? null : await getSessionUser();
  const loggedIn = user?.authenticated ?? false;

  return (
    <header className="sticky top-0 z-[2147483647] h-auto min-h-[52px] w-full bg-white/85 font-bold shadow-none backdrop-blur-[8px] [font-synthesis:auto]">
      <div className="relative box-border flex min-h-[52px] w-full items-center justify-between px-4 min-[840px]:grid min-[840px]:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <div className="mr-auto inline-flex min-w-0 items-center min-[840px]:mr-0 min-[840px]:w-28 min-[840px]:min-w-28">
          <Link
            href="/"
            aria-label="쉬었음.com 홈으로 이동"
            className="inline-flex min-h-9 w-full items-center gap-2 text-[rgba(26,31,41,0.89)] no-underline transition-colors hover:text-[rgba(26,31,41,0.89)] focus-visible:text-[rgba(26,31,41,0.89)] focus-visible:outline-none"
          >
            <Image
              src="/images/brand/rested-header-logo.svg"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              className="block h-[18px] w-auto shrink-0"
            />
            <span className="inline-flex min-w-0 items-end gap-1 whitespace-nowrap leading-none">
              <span className="text-lg font-bold leading-none tracking-normal">쉬었음</span>
              <span className="mb-[1.28px] inline-block text-[12.48px] font-semibold leading-none text-slate-400">
                .com
              </span>
            </span>
          </Link>
        </div>

        {!minimal && (
          <div className="hidden min-w-0 items-center justify-center min-[840px]:inline-flex min-[840px]:w-full">
            <nav
              aria-label="메뉴 바"
              className="flex min-w-0 flex-nowrap items-center justify-center gap-0.5 overflow-visible whitespace-nowrap"
            >
              {MENUS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="relative inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center overflow-visible whitespace-nowrap rounded-lg border-0 bg-transparent px-3 py-2 text-sm font-medium leading-5 text-[#23242a] no-underline transition-colors hover:bg-transparent hover:text-[#23242a] focus-visible:bg-transparent focus-visible:text-[#23242a] focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}

        {!minimal &&
          (loggedIn ? (
            <div className="inline-flex min-w-[50px] items-center justify-end gap-1">
              <button
                type="button"
                aria-label="알림"
                title="알림"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[rgba(26,31,41,0.78)] transition-colors hover:bg-slate-100 hover:text-[rgba(26,31,41,0.92)] focus-visible:bg-slate-100 focus-visible:text-[rgba(26,31,41,0.92)] focus-visible:outline-none"
              >
                <Bell className="size-5" aria-hidden />
              </button>

              <Link
                href="/mypage"
                aria-label="마이페이지"
                title="마이페이지"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[rgba(26,31,41,0.78)] transition-colors hover:bg-slate-100 hover:text-[rgba(26,31,41,0.92)] focus-visible:bg-slate-100 focus-visible:text-[rgba(26,31,41,0.92)] focus-visible:outline-none"
              >
                <UserRound className="size-5" aria-hidden />
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="relative inline-flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#3182f6] px-3 py-1.5 text-sm font-semibold leading-4 text-white no-underline"
            >
              로그인
            </Link>
          ))}
      </div>
    </header>
  );
}
