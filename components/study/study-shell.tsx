import Link from "next/link";
import type { ReactNode } from "react";

export function StudySidebar({ children }: { children: ReactNode }) {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-code-border bg-code-panel md:flex lg:w-60">
      {children}
    </aside>
  );
}

export function StudySidebarHeader({
  href,
  label,
  title,
  icon,
  trailing,
}: {
  href: string;
  label: string;
  title: string;
  icon: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex h-9 shrink-0 items-center justify-between px-2 text-[13px] font-semibold uppercase tracking-wide text-code-fg">
      <div className="flex min-w-0 items-center gap-1.5">
        <Link
          href={href}
          aria-label={label}
          title={label}
          className="flex size-7 shrink-0 items-center justify-center rounded text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
        >
          {icon}
        </Link>
        <h2 className="truncate leading-none">{title}</h2>
      </div>
      {trailing}
    </div>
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
    <div className="flex h-dvh min-h-[540px] w-full flex-col overflow-hidden bg-code-bg">
      <div className="flex min-h-0 flex-1">
        {sidebar}
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
      {footer}
    </div>
  );
}
