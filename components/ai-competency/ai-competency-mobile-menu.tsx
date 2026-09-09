"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import theme from "@/app/(web)/(study)/study.module.css";
import { AiCompetencyNavigation } from "@/components/ai-competency/ai-competency-navigation";
import styles from "./ai-competency-mobile-menu.module.css";

export function AiCompetencyMobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="전략게임 메뉴 열기"
        aria-controls="ai-competency-mobile-menu"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          dialogRef.current?.showModal();
          setOpen(true);
        }}
        className="flex size-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Menu aria-hidden className="size-6" />
      </button>
      <dialog
        ref={dialogRef}
        id="ai-competency-mobile-menu"
        aria-label="AI 역량검사 탐색"
        data-theme="light"
        className={`${theme.workspace} ${styles.drawer}`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className={styles.panel}>
          <div className="flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-code-border px-3">
            <span className="text-base font-semibold text-code-fg">AI 역량검사</span>
            <button
              type="button"
              aria-label="전략게임 메뉴 닫기"
              onClick={close}
              className="flex size-11 items-center justify-center rounded-lg text-code-fg hover:bg-code-hover focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-3 pb-[max(1rem,env(safe-area-inset-bottom))] font-normal">
            <AiCompetencyNavigation onNavigate={close} />
          </div>
        </div>
      </dialog>
    </>
  );
}
