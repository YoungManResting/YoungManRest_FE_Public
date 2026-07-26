"use client";

import { CodeEditor, type CursorPosition } from "./code-editor";
import { MarkdownPreview } from "./markdown-preview";

const MODES = [
  { id: "edit", label: "편집" },
  { id: "split", label: "분할" },
  { id: "preview", label: "미리보기" },
] as const;

export type MarkdownMode = (typeof MODES)[number]["id"];

/** 브레드크럼 라인 우측에 놓이는 보기 모드 토글. */
export function MarkdownModeToggle({
  mode,
  onChange,
}: {
  mode: MarkdownMode;
  onChange: (next: MarkdownMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="마크다운 보기 모드"
      className="ml-auto flex shrink-0 items-center gap-0.5 rounded border border-code-border bg-code-raised p-0.5"
    >
      {MODES.map((item) => {
        const isActive = item.id === mode;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(item.id)}
            className={`rounded px-2 py-px transition-colors ${
              isActive
                ? "bg-accent text-white"
                : "text-code-dim hover:bg-code-hover hover:text-code-fg"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function MarkdownEditor({
  value,
  mode,
  onChange,
  onCursorChange,
  fileName,
}: {
  value: string;
  mode: MarkdownMode;
  onChange: (next: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
  fileName: string;
}) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-code-bg lg:flex-row">
      {mode !== "preview" && (
        <div className="flex min-h-0 min-w-0 flex-1">
          <CodeEditor
            value={value}
            language="markdown"
            onChange={onChange}
            onCursorChange={onCursorChange}
            label={`${fileName} 마크다운 편집기`}
          />
        </div>
      )}

      {mode !== "edit" && (
        <div
          className={`thin-scroll min-h-0 min-w-0 flex-1 overflow-auto bg-code-panel/40 px-5 py-5 sm:px-7 ${
            mode === "split"
              ? "border-t border-code-border lg:border-l lg:border-t-0"
              : ""
          }`}
        >
          <MarkdownPreview source={value} />
        </div>
      )}
    </div>
  );
}
