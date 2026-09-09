"use client";

import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { StudyMobileNavigation } from "./study-mobile-navigation";
import styles from "./study-mobile.module.css";

export function StudySidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="flex size-full min-w-0 flex-col overflow-hidden">
      {children}
    </aside>
  );
}

export function StudyShell({
  sidebar,
  children,
  frameContent = true,
}: {
  sidebar: ReactNode;
  children: ReactNode;
  frameContent?: boolean;
}) {
  return (
    <div className={`${styles.shell} flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-panel md:px-2 md:pb-2 [&_*]:text-[max(14px,1em)]`}>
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
      </Group>
    </div>
  );
}
