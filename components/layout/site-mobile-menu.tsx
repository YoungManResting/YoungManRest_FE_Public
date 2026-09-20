"use client";

import { Grid2X2, LogOut, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { logOut } from "@/lib/auth/api";

type MenuItem = {
  label: string;
  href: string;
};

const DESKTOP_BREAKPOINT_QUERY = "(min-width: 840px)";

/** 모바일에서 공통 서비스와 계정 메뉴를 여는 헤더 패널. */
export function SiteMobileMenu({
  dark,
  loggedIn,
  navigationItems,
  navigationTextSize = "sm",
  serviceIcon = false,
}: {
  dark: boolean;
  loggedIn: boolean;
  navigationItems: MenuItem[];
  navigationTextSize?: "sm" | "base";
  serviceIcon?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_BREAKPOINT_QUERY);
    const closeAtDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    mediaQuery.addEventListener("change", closeAtDesktop);
    return () => mediaQuery.removeEventListener("change", closeAtDesktop);
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setOpen(false);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const handleLogout = async () => {
    closeMenu();
    try {
      await logOut();
    } catch {
      return;
    }
    router.replace("/");
    router.refresh();
  };

  const buttonClassName = dark
    ? "text-white/80 hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white"
    : "text-[rgba(26,31,41,0.78)] hover:bg-slate-100 hover:text-[rgba(26,31,41,0.92)] focus-visible:bg-slate-100 focus-visible:text-[rgba(26,31,41,0.92)]";
  const panelClassName = dark
    ? "border-white/10 bg-[#03050a] text-white"
    : "border-[#f1f3f5] bg-white text-[rgba(26,31,41,0.89)]";
  const accountClassName = dark
    ? "bg-[#5d8cff] hover:bg-[#7099ff] focus-visible:bg-[#7099ff]"
    : "bg-[#3182f6] hover:bg-[#1b64da] focus-visible:bg-[#1b64da]";
  const linkClassName = dark
    ? "border-white/10 hover:bg-white/5 focus-visible:bg-white/5"
    : "border-[#f1f3f5] hover:bg-slate-50 focus-visible:bg-slate-50";
  return (
    <div className="inline-flex min-w-0 items-center justify-end min-[840px]:hidden">
      <button
        type="button"
        aria-controls="mobile-menu"
        aria-expanded={open}
        aria-label={open ? "모바일 메뉴 닫기" : serviceIcon ? "주요 서비스 메뉴 열기" : "모바일 메뉴 열기"}
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border-0 bg-transparent transition-colors focus-visible:outline-none ${buttonClassName}`}
      >
        {open ? <X className="size-[22px]" aria-hidden /> : serviceIcon ? <Grid2X2 className="size-[22px]" aria-hidden /> : <Menu className="size-[22px]" aria-hidden />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="모바일 메뉴 닫기"
            onClick={closeMenu}
            className="fixed inset-x-0 bottom-0 top-[52px] z-[2147483648] cursor-default bg-black/20"
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-label="모바일 메뉴"
            className={`fixed inset-x-0 top-[50px] z-[2147483649] max-h-[calc(100dvh-50px)] overflow-y-auto overscroll-contain border-t px-4 pb-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] [-webkit-overflow-scrolling:touch] ${panelClassName}`}
          >
            <div className="flex flex-col">
              <div className="flex gap-2 py-3.5">
                {loggedIn ? (
                  <>
                    <Link
                      href="/mypage"
                      onClick={closeMenu}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-semibold leading-5 text-white no-underline focus-visible:outline-none ${accountClassName}`}
                    >
                      <UserRound className="size-[18px]" aria-hidden />
                      마이페이지
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border-0 px-2 py-2.5 text-sm font-semibold leading-5 text-white ${accountClassName}`}
                    >
                      <LogOut className="size-[18px]" aria-hidden />
                      로그아웃
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-sm font-semibold leading-5 text-white no-underline focus-visible:outline-none ${accountClassName}`}
                  >
                    <UserRound className="size-[18px]" aria-hidden />
                    로그인
                  </Link>
                )}
              </div>
              <nav aria-label="모바일 주요 서비스">
                {navigationItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    className={`flex w-full items-center border-b py-3.5 text-left ${navigationTextSize === "base" ? "text-base" : "text-[15px]"} font-semibold leading-5 no-underline transition-colors focus-visible:outline-none ${linkClassName}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
