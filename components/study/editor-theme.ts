import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

/**
 * CodeMirror 테마 — 색은 globals.css의 테마 토큰을 그대로 참조하므로
 * 팔레트를 바꾸면 편집기·미리보기가 함께 따라간다.
 */
const editorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "var(--color-code-bg)",
      color: "var(--color-code-fg)",
      fontSize: "12.5px",
    },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      lineHeight: "1.7",
      overflow: "auto",
    },
    ".cm-content": { padding: "12px 0", caretColor: "#ffffff" },
    ".cm-line": { padding: "0 16px" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#ffffff" },
    ".cm-gutters": {
      backgroundColor: "var(--color-code-bg)",
      color: "var(--color-code-line)",
      border: "none",
      paddingTop: "0",
    },
    // 4자리(9999줄)까지 들어가는 최소 폭
    ".cm-lineNumbers .cm-gutterElement": {
      minWidth: "32px",
      padding: "0 4px 0 0",
    },
    ".cm-activeLine": { backgroundColor: "rgba(255, 255, 255, 0.045)" },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "var(--color-code-fg)",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor:
          "color-mix(in srgb, var(--color-accent) 45%, transparent)",
      },
    ".cm-selectionMatch": {
      backgroundColor: "rgba(255, 255, 255, 0.08)",
    },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": {
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      outline: "1px solid var(--color-code-line)",
    },
    ".cm-panels": {
      backgroundColor: "var(--color-code-panel)",
      color: "var(--color-code-fg)",
    },
  },
  { dark: true },
);

const editorHighlight = HighlightStyle.define([
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: "var(--color-syn-comment)" },
  {
    tag: [
      t.keyword,
      t.controlKeyword,
      t.definitionKeyword,
      t.moduleKeyword,
      t.operatorKeyword,
      t.modifier,
      t.self,
    ],
    color: "var(--color-syn-key)",
  },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--color-syn-str)" },
  { tag: [t.number], color: "var(--color-syn-num)" },
  { tag: [t.bool, t.null, t.atom, t.constant(t.variableName)], color: "var(--color-syn-const)" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName],
    color: "var(--color-syn-fn)",
  },
  {
    tag: [t.typeName, t.className, t.namespace, t.standard(t.typeName), t.definition(t.typeName)],
    color: "var(--color-syn-type)",
  },
  {
    tag: [t.variableName, t.propertyName, t.attributeName, t.labelName],
    color: "var(--color-syn-var)",
  },
  { tag: [t.punctuation, t.separator, t.bracket, t.operator], color: "var(--color-syn-punct)" },
  { tag: t.meta, color: "var(--color-syn-fn)" },
  { tag: t.invalid, color: "#f14c4c" },

  /* 마크다운 */
  { tag: t.heading, color: "var(--color-syn-key)", fontWeight: "600" },
  { tag: t.strong, color: "#ffffff", fontWeight: "600" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: t.quote, color: "var(--color-syn-comment)" },
  { tag: t.list, color: "var(--color-syn-const)" },
  { tag: t.monospace, color: "var(--color-syn-str)" },
  { tag: [t.link, t.url], color: "var(--color-syn-const)" },
]);

export const studyEditorExtensions = [
  editorTheme,
  syntaxHighlighting(editorHighlight),
];
