"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { indentWithTab } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { indentUnit } from "@codemirror/language";
import { EditorView, keymap } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";

import type { Language } from "@/lib/study/workspace";
import { studyEditorExtensions } from "@/lib/study/editor-theme";
import {
  type CollaborationUser,
  replaceSharedText,
  useCollaborationRoom,
} from "./collaboration";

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
  label,
  editable = true,
  wrapLines = false,
}: {
  value: string;
  language: Language;
  onChange: (next: string) => void;
  label: string;
  editable?: boolean;
  /** 가로 스크롤 대신 줄을 접는다 — 좁은 화면(웹뷰)에서 쓴다. */
  wrapLines?: boolean;
}) {
  const extensions = useMemo(
    () => [
      ...studyEditorExtensions,
      LANGUAGE_EXTENSION[language],
      indentUnit.of("  "),
      keymap.of([indentWithTab]),
      EditorView.contentAttributes.of({ "aria-label": label }),
      // 산문은 줄바꿈, 코드는 가로 스크롤 — IDE 기본 동작과 같다
      ...(language === "markdown" || wrapLines
        ? [EditorView.lineWrapping]
        : []),
    ],
    [language, label, wrapLines],
  );

  return (
    <div className="min-h-0 min-w-0 flex-1 overflow-hidden bg-code-bg">
      <CodeMirror
        value={value}
        height="100%"
        theme="none"
        basicSetup={BASIC_SETUP}
        extensions={extensions}
        onChange={onChange}
        editable={editable}
        indentWithTab={false}
        className="size-full"
      />
    </div>
  );
}

export function CollaborativeCodeEditor({
  studyGroupId,
  sourceCodeId,
  initialValue,
  language,
  label,
  user,
  editable,
  replacement,
  onReplacementApplied,
  onChange,
  onStatusChange,
  wrapLines = false,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  initialValue: string;
  language: Exclude<Language, "markdown">;
  label: string;
  user: CollaborationUser;
  editable: boolean;
  replacement?: { value: string };
  onReplacementApplied?: () => void;
  onChange: (next: string) => void;
  onStatusChange?: (status: "saving" | "saved" | null) => void;
  wrapLines?: boolean;
}) {
  const { room, status } = useCollaborationRoom({
    studyGroupId,
    sourceCodeId,
    user,
  });
  const [value, setValue] = useState(initialValue);
  const [synced, setSynced] = useState(false);
  const onChangeRef = useRef(onChange);
  const onReplacementAppliedRef = useRef(onReplacementApplied);
  const sharedText = useMemo(() => room?.document.getText("content"), [room]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onReplacementAppliedRef.current = onReplacementApplied;
  }, [onReplacementApplied]);

  useEffect(() => {
    onStatusChange?.(editable ? status : null);
  }, [editable, onStatusChange, status]);

  useEffect(() => {
    if (!room) return;

    let active = true;
    const markSynced = () => {
      if (active) setSynced(true);
    };
    if (room.provider.isSynced) queueMicrotask(markSynced);
    room.provider.on("synced", markSynced);

    return () => {
      active = false;
      room.provider.off("synced", markSynced);
    };
  }, [room]);

  useEffect(() => {
    if (!room || !sharedText) return;

    const syncValue = () => {
      const next = sharedText.toString();
      setValue(next);
      onChangeRef.current(next);
    };
    sharedText.observe(syncValue);
    if (room.provider.isSynced) syncValue();
    else room.provider.on("synced", syncValue);

    return () => {
      sharedText.unobserve(syncValue);
      room.provider.off("synced", syncValue);
    };
  }, [room, sharedText]);

  useEffect(() => {
    if (!editable || !replacement || !room || !sharedText) return;

    const replace = () => {
      replaceSharedText(sharedText, replacement.value);
      onReplacementAppliedRef.current?.();
    };
    if (room.provider.isSynced) replace();
    else room.provider.on("synced", replace);

    return () => {
      room.provider.off("synced", replace);
    };
  }, [editable, replacement, room, sharedText]);

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1">
      {synced ? (
        <CodeEditor
          value={value}
          language={language}
          label={label}
          editable={editable}
          wrapLines={wrapLines}
          onChange={(next) => {
            if (editable && sharedText) replaceSharedText(sharedText, next);
          }}
        />
      ) : (
        <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center bg-code-bg text-[12.5px] text-code-faint">
          소스코드를 불러오는 중입니다.
        </div>
      )}
    </div>
  );
}
