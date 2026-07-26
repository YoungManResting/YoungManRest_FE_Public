"use client";

import { useEffect, useState } from "react";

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

        <span
          suppressHydrationWarning
          className="ml-auto text-right tabular-nums text-white/90"
        >
          {clock ?? "7월 26일 (일) 오후 9:41"}
        </span>
      </div>
    </div>
  );
}
