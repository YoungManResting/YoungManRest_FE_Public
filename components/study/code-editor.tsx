"use client";

import { useCallback, useMemo, useRef } from "react";

import type { Language } from "./data";
import { HighlightedCode } from "./highlight";

export type CursorPosition = { line: number; column: number };

/** Shared metrics — the textarea and the highlight layer must match exactly. */
const TEXT = "font-mono text-[12.5px] leading-[1.7]";
const PAD = "px-4 py-3";

function Minimap({ lines }: { lines: string[] }) {
  return (
    <div
      aria-hidden="true"
      className="hidden w-[56px] shrink-0 flex-col gap-[3px] overflow-hidden border-l border-code-border/70 bg-code-bg px-2 py-3 xl:flex"
    >
      {lines.slice(0, 90).map((line, i) => (
        <span
          key={i}
          className="h-[2px] shrink-0 rounded-full bg-code-fg/25"
          style={{ width: `${Math.min(100, line.trim().length * 1.6)}%` }}
        />
      ))}
    </div>
  );
}

export function CodeEditor({
  value,
  language,
  onChange,
  onCursorChange,
  minimap = true,
  label,
}: {
  value: string;
  language: Language;
  onChange: (next: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
  minimap?: boolean;
  label: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(() => value.split("\n"), [value]);

  const syncScroll = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    if (highlightRef.current) {
      highlightRef.current.scrollTop = textarea.scrollTop;
      highlightRef.current.scrollLeft = textarea.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.style.transform = `translateY(${-textarea.scrollTop}px)`;
    }
  }, []);

  const reportCursor = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea || !onCursorChange) return;

    const before = textarea.value.slice(0, textarea.selectionStart);
    const rows = before.split("\n");
    onCursorChange({
      line: rows.length,
      column: rows[rows.length - 1].length + 1,
    });
  }, [onCursorChange]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Tab") return;

    event.preventDefault();
    const textarea = event.currentTarget;
    const { selectionStart, selectionEnd } = textarea;
    const next = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`;

    onChange(next);
    requestAnimationFrame(() => {
      textarea.selectionStart = selectionStart + 2;
      textarea.selectionEnd = selectionStart + 2;
      reportCursor();
    });
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 bg-code-bg">
      {/* line numbers */}
      <div className="relative w-12 shrink-0 overflow-hidden bg-code-bg pt-3 text-right sm:w-14">
        <div ref={gutterRef} className={`${TEXT} pr-3 will-change-transform`}>
          {lines.map((_, i) => (
            <div key={i} className="text-code-line">
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* highlight layer + textarea */}
      <div className="relative min-h-0 min-w-0 flex-1">
        <pre
          ref={highlightRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden whitespace-pre break-normal text-code-fg ${TEXT} ${PAD}`}
        >
          <code className="font-mono">
            <HighlightedCode source={value} language={language} />
          </code>
        </pre>

        <textarea
          ref={textareaRef}
          aria-label={label}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            reportCursor();
          }}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          onKeyUp={reportCursor}
          onClick={reportCursor}
          onSelect={reportCursor}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          className={`thin-scroll absolute inset-0 size-full resize-none whitespace-pre bg-transparent text-transparent caret-white outline-none selection:bg-accent/40 ${TEXT} ${PAD}`}
        />
      </div>

      {minimap && <Minimap lines={lines} />}
    </div>
  );
}
