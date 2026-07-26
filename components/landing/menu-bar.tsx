"use client";

import { useEffect, useState } from "react";
import {
  AppleIcon,
  BatteryIcon,
  ControlCenterIcon,
  SearchIcon,
  WifiIcon,
} from "./icons";

const MENUS = ["쉬었음", "파일", "편집", "스터디", "일정", "창", "도움말"];

const formatter = new Intl.DateTimeFormat("ko-KR", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

export function MenuBar() {
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setClock(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="sticky top-0 z-40 border-b border-white/5 bg-black/25 backdrop-blur-xl">
      <div className="mx-auto flex h-8 max-w-[1600px] items-center gap-1 px-3 text-[12.5px] text-white/80">
        <AppleIcon className="mr-2 size-3.5 shrink-0 text-white/90" />
        <nav aria-label="메뉴 바" className="hidden items-center gap-1 sm:flex">
          {MENUS.map((menu, i) => (
            <span
              key={menu}
              className={`rounded px-2 py-0.5 transition-colors hover:bg-white/10 ${
                i === 0 ? "font-semibold text-white" : ""
              }`}
            >
              {menu}
            </span>
          ))}
        </nav>
        <span className="font-semibold text-white sm:hidden">쉬었음</span>

        <div className="ml-auto flex items-center gap-3.5 text-white/75">
          <BatteryIcon className="size-4" />
          <WifiIcon className="size-4" />
          <SearchIcon className="size-4" />
          <ControlCenterIcon className="size-4" />
          <span
            suppressHydrationWarning
            className="min-w-[7.5rem] text-right tabular-nums text-white/90"
          >
            {clock ?? "7월 26일 (일) 오후 9:41"}
          </span>
        </div>
      </div>
    </div>
  );
}
