"use client";

import { Ellipsis } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type StudyRequestAction = {
  label: string;
  onSelect: () => void;
  tone?: "default" | "danger";
};

export function StudyRequestActionsMenu({
  label,
  actions,
  disabled = false,
}: {
  label: string;
  actions: StudyRequestAction[];
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={`${label} 작업 메뉴`}
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        disabled={disabled}
        className="inline-flex size-7 items-center justify-center rounded-md text-code-faint hover:bg-code-hover hover:text-code-fg disabled:cursor-not-allowed disabled:opacity-60"
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((current) => !current);
        }}
      >
        <Ellipsis aria-hidden className="size-4" />
      </button>
      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label={`${label} 작업`}
          className="absolute right-0 top-full z-20 mt-1 min-w-24 overflow-hidden rounded-md border border-code-border bg-code-panel py-1 shadow-lg"
          onClick={(event) => event.stopPropagation()}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              className={`flex w-full items-center px-3 py-2 text-left text-[11px] font-medium hover:bg-code-hover ${
                action.tone === "danger" ? "text-red-400" : "text-code-fg"
              }`}
              onClick={() => {
                setIsOpen(false);
                action.onSelect();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
