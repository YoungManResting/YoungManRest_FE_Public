"use client";

import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";

type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  widthClassName?: string;
  square?: boolean;
  closeOnDismiss?: boolean;
};

export function Modal({
  open,
  title,
  description,
  children,
  footer,
  onClose,
  widthClassName = "max-w-2xl",
  square = false,
  closeOnDismiss = true,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (closeOnDismiss && event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [closeOnDismiss, onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (closeOnDismiss && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        style={
          square
            ? {
                width:
                  "min(42rem, calc(100vw - 2rem), calc(100dvh - 2rem))",
                height:
                  "min(42rem, calc(100vw - 2rem), calc(100dvh - 2rem))",
              }
            : undefined
        }
        className={`max-h-[calc(100dvh-2rem)] ${
          square ? "" : `w-full ${widthClassName}`
        } overflow-hidden rounded-xl border border-code-border bg-code-raised text-code-fg shadow-2xl`}
      >
        <div
          className={`flex max-h-[calc(100dvh-2rem)] flex-col ${
            square ? "h-full" : ""
          }`}
        >
          <header className="flex shrink-0 items-start gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-base font-semibold text-code-fg">
                {title}
              </h2>
              {description && (
                <p
                  id={descriptionId}
                  className="mt-1 text-[12.5px] leading-5 text-code-faint"
                >
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="모달 닫기"
              className="-mr-1 flex size-8 shrink-0 items-center justify-center rounded-md text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>

          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {children}
          </div>

          {footer && (
            <footer className="shrink-0 border-t border-code-border px-5 py-3.5">
              {footer}
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
