import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function MyPageSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl bg-[#f9fafb] pb-2 ${className ?? ""}`}
    >
      <h2 className="px-5 pb-1 pt-4 text-[16px] font-bold tracking-[-0.02em] text-[#333d4b]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function MyPageItem({
  title,
  value,
  onClick,
  disabled = false,
  danger = false,
}: {
  title: string;
  value?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  const content = (
    <>
      <span
        className={`min-w-0 text-[16px] font-semibold tracking-[-0.02em] ${danger ? "text-[#ff3b30]" : "text-[#333d4b]"}`}
      >
        {title}
      </span>
      <span className="ml-auto flex min-w-0 items-center gap-2">
        {value && (
          <span className="truncate text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]">
            {value}
          </span>
        )}
        <ChevronRight
          className={`size-5 shrink-0 ${danger ? "text-[#ff3b30]" : "text-[#6b7684]"}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
    </>
  );

  const className =
    "flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors duration-150";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${className} cursor-pointer hover:bg-[#f2f4f6] disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
