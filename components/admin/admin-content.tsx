import type { ReactNode } from "react";

export function AdminContent({
  children,
  ariaLabel,
}: {
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <section
      aria-label={ariaLabel}
      className="mx-auto w-full max-w-[700px] px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8"
    >
      {children}
    </section>
  );
}
