import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function MyPageSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-3 px-1 text-[15px] font-semibold text-[#191f28]">
        {title}
      </h2>
      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {children}
      </div>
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
        className={`min-w-0 text-[15px] font-medium ${danger ? "text-red-600" : "text-[#333d4b]"}`}
      >
        {title}
      </span>
      <span className="ml-auto flex min-w-0 items-center gap-2">
        {value && (
          <span className="truncate text-[14px] font-normal text-[#8b95a1]">
            {value}
          </span>
        )}
        <ChevronRight
          className={`size-5 shrink-0 ${danger ? "text-red-400" : "text-[#b0b8c1]"}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
    </>
  );

  const className =
    "flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${className} cursor-pointer hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
