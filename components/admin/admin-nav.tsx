"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type AdminNavItem = {
  label: string;
  href: string;
};

const NAV_CLASS_NAME =
  "flex w-max max-w-full flex-col items-stretch gap-1 p-2.5 max-md:w-full max-md:flex-row max-md:overflow-x-auto max-md:p-2";
const ITEM_CLASS_NAME =
  "inline-flex min-h-10 w-auto items-center justify-start gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left text-base font-semibold leading-5 no-underline max-md:min-h-9 max-md:px-2.5 max-md:py-1.5";
const ITEM_ACTIVE_CLASS_NAME = "bg-slate-50 text-slate-900";
const ITEM_INACTIVE_CLASS_NAME =
  "bg-transparent text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900";

/** 현재 경로를 알아야 하므로 사이드바 메뉴만 클라이언트 리프로 분리한다. */
export function AdminNav({ items }: { items: AdminNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="관리자 메뉴" className={NAV_CLASS_NAME}>
      {items.map((item) => {
        const active = pathname === item.href;

        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`${ITEM_CLASS_NAME} ${
              active ? ITEM_ACTIVE_CLASS_NAME : ITEM_INACTIVE_CLASS_NAME
            }`}
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
