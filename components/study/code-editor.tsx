"use client";

import { useCallback, useMemo, useRef, useState } from "react";

import type { Language } from "./data";
import { highlightToHtml } from "./highlight";

export type CursorPosition = { line: number; column: number };

/**
 * 줄 높이·패딩은 세 겹(줄 번호 / 하이라이트 / textarea)이 픽셀 단위로
 * 일치해야 하므로 정수 px로 고정한다. 소수 줄 높이(12.5px * 1.7 = 21.25px)는
 * 줄이 늘어날수록 레이어 간 오차가 누적된다.
 */
const LINE_HEIGHT = 21;
const PAD_Y = 12;
const PAD_X = 16;

const TEXT = "font-mono text-[12.5px] leading-[21px]";

const boxStyle = {
  paddingTop: PAD_Y,
  paddingBottom: PAD_Y,
  paddingLeft: PAD_X,
  paddingRight: PAD_X,
} as const;

export function CodeEditor({
  value,
  language,
  onChange,
  onCursorChange,
  label,
}: {
  value: string;
  language: Language;
  onChange: (next: string) => void;
  onCursorChange?: (position: CursorPosition) => void;
  label: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);

  const [focused, setFocused] = useState(false);
  const [activeLine, setActiveLine] = useState(1);

  const lines = useMemo(() => value.split("\n"), [value]);
  const html = useMemo(() => highlightToHtml(value, language), [value, language]);

  /** 스크롤은 textarea가 담당하고, 나머지 레이어는 transform으로 따라간다. */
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
    if (activeLineRef.current) {
      activeLineRef.current.style.transform = `translateY(${-textarea.scrollTop}px)`;
    }
  }, []);

  const syncCursor = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const before = textarea.value.slice(0, textarea.selectionStart);
    const rows = before.split("\n");
    const position = {
      line: rows.length,
      column: rows[rows.length - 1].length + 1,
    };

    setActiveLine(position.line);
    onCursorChange?.(position);
  }, [onCursorChange]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Tab") return;

    // IDE와 동일하게 Tab은 포커스 이동이 아니라 들여쓰기로 동작한다.
    event.preventDefault();
    const textarea = event.currentTarget;
    const { selectionStart, selectionEnd } = textarea;
    const next = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`;

    onChange(next);
    requestAnimationFrame(() => {
      textarea.selectionStart = selectionStart + 2;
      textarea.selectionEnd = selectionStart + 2;
      syncCursor();
    });
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 bg-code-bg">
      {/* 줄 번호 — 4자리(9999줄)까지 잘리지 않는 폭 */}
      <div className="relative w-9 shrink-0 overflow-hidden bg-code-bg text-right">
        <div
          ref={gutterRef}
          className={`${TEXT} pr-1 will-change-transform`}
          style={{ paddingTop: PAD_Y }}
        >
          {lines.map((_, i) => (
            <div
              key={i}
              className={
                focused && i + 1 === activeLine ? "text-code-fg" : "text-code-line"
              }
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* 활성 줄 표시 + 하이라이트 레이어 + 입력 레이어 */}
      <div className="relative min-h-0 min-w-0 flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div ref={activeLineRef} className="relative h-full will-change-transform">
            {focused && (
              <div
                className="absolute inset-x-0 bg-white/[0.045]"
                style={{
                  top: (activeLine - 1) * LINE_HEIGHT + PAD_Y,
                  height: LINE_HEIGHT,
                }}
              />
            )}
          </div>
        </div>

        <pre
          ref={highlightRef}
          aria-hidden="true"
          className={`code-highlight pointer-events-none absolute inset-0 overflow-hidden whitespace-pre break-normal text-code-fg ${TEXT}`}
          style={boxStyle}
        >
          {/* highlight.js가 HTML을 이스케이프하므로 안전하다 */}
          <code
            className="font-mono"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </pre>

        <textarea
          ref={textareaRef}
          aria-label={label}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            syncCursor();
          }}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          onKeyUp={syncCursor}
          onClick={syncCursor}
          onSelect={syncCursor}
          onFocus={() => {
            setFocused(true);
            syncCursor();
          }}
          onBlur={() => setFocused(false)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          style={boxStyle}
          className={`thin-scroll absolute inset-0 size-full resize-none whitespace-pre bg-transparent text-transparent caret-white outline-none selection:bg-accent/40 ${TEXT}`}
        />
      </div>
    </div>
  );
}
