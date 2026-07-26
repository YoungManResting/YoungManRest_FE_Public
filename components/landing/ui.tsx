import { ArrowRightIcon } from "@/components/icons";

/* ------------------------------------------------------------------ */
/* buttons                                                             */
/* ------------------------------------------------------------------ */

const PRIMARY =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-gradient-to-b from-[#1a91ea] to-[#0064bd] px-5 text-[14.5px] font-semibold text-white ring-1 ring-inset ring-white/20 shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_10px_24px_-10px_rgba(0,120,212,0.9)] transition hover:brightness-[1.08] active:translate-y-px";

const GHOST =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-white/[0.07] px-5 text-[14.5px] font-medium text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur transition hover:bg-white/[0.12] hover:text-white active:translate-y-px";

export function PrimaryLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className={PRIMARY}>
      {children}
    </a>
  );
}

export function GhostLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className={GHOST}>
      {children}
      <ArrowRightIcon className="size-4" />
    </a>
  );
}

export function PrimaryButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className={PRIMARY}>
      {children}
    </button>
  );
}

export function GhostButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className={GHOST}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* section heading                                                     */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  label,
  title,
  description,
  align = "left",
}: {
  label: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div
      className={
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"
      }
    >
      <p className="font-mono text-[12.5px] text-syn-comment">{label}</p>
      <h2 className="mt-3 text-[26px] font-semibold leading-[1.25] tracking-tight text-white sm:text-[34px]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-[15px] leading-relaxed text-white/55 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* small window-styled panel                                           */
/* ------------------------------------------------------------------ */

export function Panel({
  title,
  right,
  children,
  className = "",
  bodyClassName = "",
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={`panel-shadow overflow-hidden rounded-xl border border-code-border bg-code-bg ${className}`}
    >
      <div className="flex h-9 items-center gap-3 border-b border-code-border bg-code-panel px-3.5">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="truncate font-mono text-[11.5px] text-code-dim">
          {title}
        </span>
        {right && <span className="ml-auto shrink-0">{right}</span>}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
