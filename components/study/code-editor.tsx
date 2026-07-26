"use client";

import { useMemo, useRef } from "react";

import { indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { EditorView, keymap } from "@codemirror/view";
import CodeMirror, { type ViewUpdate } from "@uiw/react-codemirror";

import type { Language } from "./data";
import { studyEditorExtensions } from "./editor-theme";

export type CursorPosition = { line: number; column: number };

/** 언어 확장은 문서가 바뀌어도 재생성되지 않도록 모듈 스코프에 둔다. */
const LANGUAGE_EXTENSION = {
  java: java(),
  python: python(),
  markdown: markdown({ base: markdownLanguage, codeLanguages: [] }),
} as const;

/** CodeMirror 기본 구성 중 이 편집기에서 켤 기능만 남긴다. */
const BASIC_SETUP = {
  lineNumbers: true,
  highlightActiveLine: true,
  highlightActiveLineGutter: true,
  foldGutter: false,
  // 언어 서버가 없어 의미 있는 후보를 줄 수 없으므로 자동완성 팝업은 끈다
  autocompletion: false,
  bracketMatching: true,
  closeBrackets: true,
  highlightSelectionMatches: true,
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
  const lastPosition = useRef("");

  const extensions = useMemo(
    () => [
      ...studyEditorExtensions,
      LANGUAGE_EXTENSION[language],
      indentUnit.of("  "),
      keymap.of([indentWithTab]),
      EditorView.contentAttributes.of({ "aria-label": label }),
      // 산문은 줄바꿈, 코드는 가로 스크롤 — IDE 기본 동작과 같다
      ...(language === "markdown" ? [EditorView.lineWrapping] : []),
    ],
    [language, label],
  );

  const handleUpdate = (update: ViewUpdate) => {
    if (!onCursorChange) return;
    if (!update.selectionSet && !update.docChanged) return;

    const { head } = update.state.selection.main;
    const line = update.state.doc.lineAt(head);
    const position = { line: line.number, column: head - line.from + 1 };
    const key = `${position.line}:${position.column}`;

    if (key === lastPosition.current) return;
    lastPosition.current = key;
    onCursorChange(position);
  };

  return (
    <div className="min-h-0 min-w-0 flex-1 overflow-hidden bg-code-bg">
      <CodeMirror
        value={value}
        height="100%"
        theme="none"
        basicSetup={BASIC_SETUP}
        extensions={extensions}
        onChange={onChange}
        onUpdate={handleUpdate}
        indentWithTab={false}
        className="size-full"
      />
    </div>
  );
}
