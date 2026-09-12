import type { ReactNode } from "react";

export function AdminContent({
  children,
  ariaLabel,
  maxWidthClassName = "max-w-[700px]",
}: {
  children: ReactNode;
  ariaLabel?: string;
  maxWidthClassName?: string;
}) {
  return (
    <section
      aria-label={ariaLabel}
      className={`mx-auto w-full ${maxWidthClassName} px-5 pb-24 pt-12 max-[480px]:pb-16 max-[480px]:pt-8`}
    >
      {children}
    </section>
  );
}
