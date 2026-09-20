import type { HTMLAttributes, ReactNode } from "react";

import styles from "./study-scroll-area.module.css";

type StudyScrollAreaProps = Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "className"
> & {
  as?: "div" | "nav";
  children: ReactNode;
  className?: string;
};

export function StudyScrollArea({
  as = "div",
  children,
  className,
  ...props
}: StudyScrollAreaProps) {
  const scrollClassName = `${styles.scrollArea} ${className ?? ""}`;

  if (as === "nav") {
    return (
      <nav {...props} className={scrollClassName}>
        {children}
      </nav>
    );
  }

  return (
    <div {...props} className={scrollClassName}>
      {children}
    </div>
  );
}
