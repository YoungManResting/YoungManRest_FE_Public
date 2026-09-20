"use client";

import { Settings } from "lucide-react";
import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { StudyMobileNavigation } from "./study-mobile-navigation";
import styles from "./study-mobile.module.css";
import shellStyles from "./study-shell.module.css";

export function StudySidebar({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <aside className="flex size-full min-w-0 flex-col overflow-hidden">
      <header className="hidden min-h-12 shrink-0 items-center border-b border-code-border px-3 text-sm font-semibold text-code-fg md:flex">
        내 스터디
      </header>
      {children}
      {footer}
    </aside>
  );
}

export function StudySidebarFooter({ nickname }: { nickname: string }) {
  return (
    <footer className="flex min-h-12 shrink-0 items-center justify-between border-t border-code-border px-3">
      <span className="min-w-0 truncate text-[12.5px] font-medium text-code-fg">
        {nickname}
      </span>
      <button
        type="button"
        disabled
        aria-label="설정 준비 중"
        title="설정 준비 중"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-code-dim disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Settings aria-hidden className="size-4" />
      </button>
    </footer>
  );
}

export function StudyShell({
  sidebar,
  rightSidebar,
  rightSidebarDefaultSize = 240,
  children,
  frameContent = true,
}: {
  sidebar: ReactNode;
  rightSidebar?: ReactNode;
  rightSidebarDefaultSize?: number;
  children: ReactNode;
  frameContent?: boolean;
}) {
  return (
    <div className={`${styles.shell} ${shellStyles.textFloor} flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-panel md:px-2 md:pb-2`}>
      <StudyMobileNavigation>{sidebar}</StudyMobileNavigation>
      <Group
        className="min-h-0 flex-1 overflow-hidden"
        orientation="horizontal"
      >
        <Panel
          id="study-sidebar-panel"
          defaultSize={240}
          maxSize={420}
          className="hidden overflow-hidden rounded-md border border-code-border bg-code-panel md:block"
        >
          {sidebar}
        </Panel>
        <Separator className="relative hidden w-2 shrink-0 cursor-col-resize md:block before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
        <Panel className="min-w-0 overflow-hidden">
          <main
            className={`flex size-full min-w-0 flex-col overflow-hidden ${
              frameContent
                ? "bg-code-bg md:rounded-md md:border md:border-code-border"
                : "bg-code-panel"
            }`}
          >
            {children}
          </main>
        </Panel>
        {rightSidebar && (
          <>
            <Separator className="relative hidden w-2 shrink-0 cursor-col-resize md:block before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
            <Panel
              id="study-right-sidebar-panel"
              defaultSize={rightSidebarDefaultSize}
              maxSize={420}
              className="hidden overflow-hidden rounded-md border border-code-border bg-code-panel md:block"
            >
              {rightSidebar}
            </Panel>
          </>
        )}
      </Group>
    </div>
  );
}
