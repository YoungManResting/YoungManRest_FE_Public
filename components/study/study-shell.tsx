import type { ReactNode } from "react";

export function StudySidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="hidden w-56 shrink-0 flex-col bg-code-panel md:flex lg:w-60">
      {children}
    </aside>
  );
}

export function StudyShell({
  sidebar,
  children,
  footer,
}: {
  sidebar: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-code-bg">
      <div className="flex min-h-0 flex-1">
        {sidebar}
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      {footer}
    </div>
  );
}
