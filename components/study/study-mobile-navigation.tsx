"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import styles from "./study-mobile.module.css";

const NavigationContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

export function StudyMobileNavigationProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <NavigationContext value={{ open, setOpen }}>{children}</NavigationContext>;
}

export function StudyMobileMenuButton() {
  const navigation = useContext(NavigationContext);
  if (!navigation) return null;
  return (
    <button
      type="button"
      aria-label="스터디 탐색기 열기"
      aria-controls="study-mobile-navigation"
      aria-expanded={navigation.open}
      aria-haspopup="dialog"
      className="mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-code-fg hover:bg-code-hover focus-visible:outline-2 md:hidden"
      onClick={() => {
        navigation.setOpen(true);
      }}
    >
      <Menu aria-hidden className="size-6" />
    </button>
  );
}

export function StudyMobileNavigation({ children }: { children: ReactNode }) {
  const navigation = useContext(NavigationContext);
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = navigation?.open ?? false;

  useEffect(() => { dialogRef.current?.close(); }, [pathname]);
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
    dialogRef.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  if (!navigation) return null;
  const close = () => dialogRef.current?.close();
  return (
    <dialog
      ref={dialogRef}
      id="study-mobile-navigation"
      aria-label="스터디 탐색기"
      className={styles.drawer}
      onClose={() => navigation.setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={styles.drawerPanel}>
        <div className="flex min-h-14 shrink-0 items-center justify-between border-b border-code-border px-3">
          <Link href="/study" onClick={close} className="flex min-h-11 items-center font-semibold text-code-fg">내 스터디</Link>
          <button type="button" aria-label="스터디 탐색기 닫기" onClick={close} className="flex size-11 items-center justify-center rounded-lg hover:bg-code-hover focus-visible:outline-2">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div
          className={styles.navigation}
          onClick={(event) => {
            const target = event.target as HTMLElement;
            if (target.closest("a, button:not([aria-expanded])")) close();
          }}
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}
