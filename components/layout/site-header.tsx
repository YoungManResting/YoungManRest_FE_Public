import Link from "next/link";
import Image from "next/image";
import { Bell, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { getSessionUser } from "@/lib/session";

type MenuItem = {
  label: string;
  href: string;
};

const MENUS: MenuItem[] = [
  { label: "스터디", href: "/study" },
  { label: "커뮤니티", href: "/community" },
  { label: "Todo", href: "/todolist" },
  { label: "포트폴리오", href: "/portfolio" },
  { label: "만다라트", href: "/mandalart" },
];

export function SiteBrand({
  dark = false,
  href = "/",
}: {
  dark?: boolean;
  href?: string | null;
}) {
  const className = `inline-flex min-h-9 w-full items-center gap-2 no-underline transition-colors focus-visible:outline-none ${
    dark
      ? "text-code-fg hover:text-code-fg focus-visible:text-code-fg"
      : "text-[rgba(26,31,41,0.89)] hover:text-[rgba(26,31,41,0.89)] focus-visible:text-[rgba(26,31,41,0.89)]"
  }`;
  const brand = (
    <>
      <Image
        src="/images/brand/rested-header-logo.svg"
        alt=""
        aria-hidden="true"
        width={32}
        height={32}
        className="block h-[18px] w-auto shrink-0"
      />
      <span className="inline-flex min-w-0 items-end gap-1 whitespace-nowrap leading-none">
        <span className="text-lg font-bold leading-none tracking-normal">
          쉬었음
        </span>
        <span className="mb-[1.28px] inline-block text-[12.48px] font-semibold leading-none text-slate-400">
          .com
        </span>
      </span>
    </>
  );

  return (
    <div className="mr-auto inline-flex min-w-0 items-center min-[840px]:mr-0 min-[840px]:w-28 min-[840px]:min-w-28">
      {href ? (
        <Link
          href={href}
          aria-label="쉬었음.com 홈으로 이동"
          className={className}
        >
          {brand}
        </Link>
      ) : (
        <span className={className}>{brand}</span>
      )}
    </div>
  );
}

export function SiteLoginButton() {
  return (
    <Link
      href="/login"
      className="relative inline-flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#3182f6] px-3 py-1.5 text-sm font-semibold leading-4 text-white no-underline"
    >
      로그인
    </Link>
  );
}

export function SiteAccountActions({ dark = false }: { dark?: boolean }) {
  const color = dark
    ? "text-code-fg hover:bg-white/10 hover:text-code-fg focus-visible:bg-white/10 focus-visible:text-code-fg"
    : "text-[rgba(26,31,41,0.78)] hover:bg-slate-100 hover:text-[rgba(26,31,41,0.92)] focus-visible:bg-slate-100 focus-visible:text-[rgba(26,31,41,0.92)]";

  return (
    <div className="inline-flex min-w-[50px] items-center justify-end gap-1">
      <button
        type="button"
        aria-label="알림"
        title="알림"
        className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent transition-colors focus-visible:outline-none ${color}`}
      >
        <Bell className="size-5" aria-hidden />
      </button>

      <Link
        href="/mypage"
        aria-label="마이페이지"
        title="마이페이지"
        className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent transition-colors focus-visible:outline-none ${color}`}
      >
        <UserRound className="size-5" aria-hidden />
      </Link>
    </div>
  );
}

/** macOS 메뉴 바 형태의 공통 헤더. */
function SiteHeaderContent({
  user,
  showNavigation,
  navigationItems,
  rightAction,
}: {
  user: Awaited<ReturnType<typeof getSessionUser>>;
  showNavigation: boolean;
  navigationItems?: MenuItem[];
  rightAction?: ReactNode;
}) {
  const loggedIn = user?.authenticated ?? false;
  const defaultMenus = user?.isAdmin
    ? [...MENUS, { label: "관리자", href: "/admin" }]
    : MENUS;
  const menus = navigationItems ?? defaultMenus;

  return (
    <>
      <div className="hidden min-w-0 items-center justify-start min-[840px]:inline-flex min-[840px]:w-full">
        {showNavigation && (
          <nav
            aria-label="메뉴 바"
            className="flex min-w-0 flex-nowrap items-center justify-start gap-0.5 overflow-visible whitespace-nowrap"
          >
            {menus.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="relative inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center overflow-visible whitespace-nowrap rounded-lg border-0 bg-transparent px-3 py-2 text-sm font-medium leading-5 text-[#23242a] no-underline transition-colors hover:bg-transparent hover:text-[#23242a] focus-visible:bg-transparent focus-visible:text-[#23242a] focus-visible:outline-none"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      {rightAction}
      {loggedIn ? <SiteAccountActions /> : <SiteLoginButton />}
    </>
  );
}

export async function SiteHeader({
  minimal = false,
  showNavigation = true,
  brandHref = "/",
  navigationItems,
  rightAction,
}: {
  minimal?: boolean;
  showNavigation?: boolean;
  brandHref?: string | null;
  navigationItems?: MenuItem[];
  rightAction?: ReactNode;
}) {
  const user = minimal ? null : await getSessionUser();

  return (
    <header className="sticky top-0 z-[2147483647] h-auto min-h-[52px] w-full bg-white/85 font-bold shadow-none backdrop-blur-[8px] [font-synthesis:auto]">
      <div className="relative box-border flex min-h-[52px] w-full items-center justify-between px-4 min-[840px]:grid min-[840px]:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <SiteBrand href={brandHref} />

        {!minimal && (
          <SiteHeaderContent
            user={user}
            showNavigation={showNavigation}
            navigationItems={navigationItems}
            rightAction={rightAction}
          />
        )}
      </div>
    </header>
  );
}
