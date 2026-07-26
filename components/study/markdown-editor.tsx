"use client";

import { useState } from "react";

import { CodeEditor, type CursorPosition } from "./code-editor";
import { MarkdownPreview } from "./markdown-preview";

const MODES = [
  { id: "edit", label: "편집" },
  { id: "split", label: "분할" },
  { id: "preview", label: "미리보기" },
] as const;

type Mode = (typeof MODES)[number]["id"];

export function MarkdownEditor({
  value,
  onChange,
  onCursorChange,
  fileName,
}: {
  value: string;
  onChange: (next: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
  fileName: string;
}) {
  const [mode, setMode] = useState<Mode>("split");
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-code-bg">
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-code-border px-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-code-faint">
          markdown
        </span>
        <span className="hidden text-[11.5px] text-code-faint sm:inline">
          {words}단어
        </span>
        <div
          role="group"
          aria-label="마크다운 보기 모드"
          className="ml-auto flex items-center gap-0.5 rounded-md border border-code-border bg-code-raised p-0.5"
        >
          {MODES.map((item) => {
            const isActive = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMode(item.id)}
                className={`rounded px-2 py-1 text-[11.5px] transition-colors ${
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
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {mode !== "preview" && (
          <div className="flex min-h-0 min-w-0 flex-1">
            <CodeEditor
              value={value}
              language="markdown"
              onChange={onChange}
              onCursorChange={onCursorChange}
              minimap={false}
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
    </div>
  );
}
