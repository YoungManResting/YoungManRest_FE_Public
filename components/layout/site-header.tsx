import Link from "next/link";
import Image from "next/image";
import { UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { getSessionUser } from "@/lib/session";

import { SiteMobileMenu } from "./site-mobile-menu";

type MenuItem = {
  label: string;
  href: string;
};

const MENUS: MenuItem[] = [
  { label: "스터디", href: "/study" },
  { label: "AI 역량검사", href: "/ai-%EC%97%AD%EB%9F%89%EA%B2%80%EC%82%AC" },
  { label: "바이브코치", href: "/vibe-coach" },
  { label: "커뮤니티", href: "/community" },
  { label: "What Is", href: "/what-is" },
  { label: "Todo", href: "/todolist" },
  { label: "만다라트", href: "/mandalart" },
];

export function SiteBrand({
  dark = false,
  href = "/",
  title,
}: {
  dark?: boolean;
  href?: string | null;
  title?: string;
}) {
  const className = `inline-flex min-h-9 w-full items-center gap-2 no-underline transition-colors focus-visible:outline-none ${
    dark
      ? "text-code-fg hover:text-code-fg focus-visible:text-code-fg"
      : "text-[rgba(26,31,41,0.89)] hover:text-[rgba(26,31,41,0.89)] focus-visible:text-[rgba(26,31,41,0.89)]"
  }`;
  const brand = title ? (
    <>
      <Image
        src="/images/brand/rested-header-logo.svg"
        alt=""
        aria-hidden="true"
        width={32}
        height={32}
        className="block h-[18px] w-auto shrink-0"
      />
      <span className="min-w-0 text-lg font-bold leading-none tracking-normal">
        {title}
      </span>
    </>
  ) : (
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
    <div
      className={
        title
          ? "mr-auto inline-flex min-w-0 flex-1 items-center min-[840px]:mr-0 min-[840px]:flex-none"
          : "mr-auto inline-flex min-w-0 items-center min-[840px]:mr-0 min-[840px]:w-28 min-[840px]:min-w-28"
      }
    >
      {href ? (
        <Link
          href={href}
          aria-label={`${title ?? "쉬었음.com"} 홈으로 이동`}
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

export function SiteLoginButton({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      href="/login"
      className={`relative inline-flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 px-3 py-1.5 text-sm font-semibold leading-4 text-white no-underline ${
        dark
          ? "bg-[#5d8cff] shadow-[0_0_18px_rgba(93,140,255,0.25)]"
          : "bg-[#3182f6]"
      }`}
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
    <div className="inline-flex items-center justify-end">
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
  adminNavigationOnly,
  navigationItems,
  navigationTextSize,
  navigationAlignment,
  rightAction,
  dark,
  hasLeftAction,
}: {
  user: Awaited<ReturnType<typeof getSessionUser>>;
  showNavigation: boolean;
  adminNavigationOnly: boolean;
  navigationItems?: MenuItem[];
  navigationTextSize: "sm" | "base";
  navigationAlignment: "start" | "center";
  rightAction?: ReactNode;
  dark: boolean;
  hasLeftAction: boolean;
}) {
  const loggedIn = user?.authenticated ?? false;
  const defaultMenus = adminNavigationOnly
    ? user?.isAdmin
      ? [{ label: "관리자", href: "/admin" }]
      : []
    : user?.isAdmin
      ? [...MENUS, { label: "관리자", href: "/admin" }]
      : MENUS;
  const menus = navigationItems ?? defaultMenus;

  return (
    <>
      <div
        className={`hidden min-w-0 items-center ${navigationAlignment === "center" ? "justify-center" : "justify-start"} min-[840px]:inline-flex min-[840px]:w-full`}
      >
        {showNavigation && (
          <nav
            aria-label="메뉴 바"
            className={`flex min-w-0 flex-nowrap items-center ${navigationAlignment === "center" ? "justify-center" : "justify-start"} gap-0.5 overflow-visible whitespace-nowrap`}
          >
            {menus.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`relative inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center overflow-visible whitespace-nowrap rounded-lg border-0 bg-transparent px-3 py-2 ${navigationTextSize === "base" ? "text-base" : "text-sm"} font-medium leading-5 no-underline transition-colors focus-visible:outline-none ${
                  dark
                    ? "text-white/62 hover:text-white focus-visible:text-white"
                    : "text-[#23242a] hover:text-[#23242a] focus-visible:text-[#23242a]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className="hidden items-center gap-1 min-[840px]:contents">
        {rightAction}
        {loggedIn ? <SiteAccountActions dark={dark} /> : <SiteLoginButton dark={dark} />}
      </div>
      {rightAction && <div className="min-[840px]:hidden">{rightAction}</div>}
      {showNavigation && (
        <SiteMobileMenu
          serviceIcon={hasLeftAction}
          dark={dark}
          loggedIn={loggedIn}
          navigationItems={menus}
          navigationTextSize={navigationTextSize}
        />
      )}
    </>
  );
}

export async function SiteHeader({
  minimal = false,
  showNavigation = true,
  adminNavigationOnly = false,
  brandHref = "/",
  brandTitle,
  navigationItems,
  navigationTextSize = "sm",
  navigationAlignment = "start",
  rightAction,
  dark = false,
  transparent = false,
  leftAction,
}: {
  minimal?: boolean;
  showNavigation?: boolean;
  adminNavigationOnly?: boolean;
  brandHref?: string | null;
  brandTitle?: string;
  navigationItems?: MenuItem[];
  navigationTextSize?: "sm" | "base";
  navigationAlignment?: "start" | "center";
  rightAction?: ReactNode;
  dark?: boolean;
  transparent?: boolean;
  leftAction?: ReactNode;
}) {
  const user = minimal ? null : await getSessionUser();

  return (
    <header
      className={`sticky top-0 z-[2147483647] h-auto min-h-[50px] w-full font-bold shadow-none backdrop-blur-[8px] [font-synthesis:auto] ${
        dark
          ? "bg-[#03050a]/85 text-white"
          : transparent
            ? "rounded-t-2xl bg-white/35"
            : "bg-white/85"
      }`}
    >
      <div className="relative box-border flex min-h-[50px] w-full items-center justify-between px-4 min-[840px]:grid min-[840px]:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
      {leftAction && <div className="mr-2 flex shrink-0 md:hidden">{leftAction}</div>}
      <SiteBrand dark={dark} href={brandHref} title={brandTitle} />

        {!minimal && (
          <SiteHeaderContent
            user={user}
            showNavigation={showNavigation}
            adminNavigationOnly={adminNavigationOnly}
            navigationItems={navigationItems}
            navigationTextSize={navigationTextSize}
            navigationAlignment={navigationAlignment}
            rightAction={rightAction}
            dark={dark}
            hasLeftAction={Boolean(leftAction)}
          />
        )}
      </div>
    </header>
  );
}
