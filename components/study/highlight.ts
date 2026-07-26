import hljs from "highlight.js/lib/core";
import java from "highlight.js/lib/languages/java";
import markdown from "highlight.js/lib/languages/markdown";
import python from "highlight.js/lib/languages/python";

import type { Language } from "./data";

/**
 * highlight.js core + 이 프로젝트가 쓰는 3개 언어만 등록한다.
 * 색상은 globals.css의 `.hljs-*` → `--color-syn-*` 매핑으로 입힌다.
 */
hljs.registerLanguage("java", java);
hljs.registerLanguage("python", python);
hljs.registerLanguage("markdown", markdown);

export function highlightToHtml(source: string, language: Language): string {
  return hljs.highlight(source, { language, ignoreIllegals: true }).value;
}
