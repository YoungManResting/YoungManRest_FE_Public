"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Group, Panel, Separator } from "react-resizable-panels";

import theme from "@/app/(web)/(study)/study.module.css";
import { TodoListCreateDialog } from "@/components/todo-list/todo-list-create-dialog";
import { TodoListNavigation } from "@/components/todo-list/todo-list-navigation";
import styles from "./todo-list-workspace.module.css";

export function TodoListWorkspace({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isIntroduction = pathname === "/todolist";

  return (
    <div
      data-theme="light"
      className={`${theme.workspace} ${styles.workspace} flex min-h-0 flex-1 flex-col bg-code-panel`}
    >
      <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-panel md:px-2 md:pb-2">
        <Group className="min-h-0 flex-1 overflow-hidden" orientation="horizontal">
          <Panel
            id="todo-list-sidebar-panel"
            defaultSize={240}
            maxSize={420}
            className="hidden overflow-hidden rounded-md border border-code-border bg-code-panel md:block"
          >
            <aside
              aria-label="Todo 탐색"
              className="size-full overflow-y-auto overscroll-contain text-code-dim"
            >
              <TodoListNavigation />
            </aside>
          </Panel>
          <Separator className="relative hidden w-2 shrink-0 cursor-col-resize md:block before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />
          <Panel className="min-w-0 overflow-hidden">
            <main className="relative flex size-full min-w-0 flex-col overflow-hidden bg-code-bg md:rounded-md md:border md:border-code-border">
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {children}
              </div>
              {!isIntroduction ? <TodoListCreateDialog /> : null}
            </main>
          </Panel>
        </Group>
      </div>
    </div>
  );
}
