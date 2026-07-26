import type { Language } from "./data";

/**
 * Tiny tokenizer used to paint a syntax-highlighted layer underneath the
 * editor textarea. Tokens only carry colors — never font weight or style —
 * because the highlight layer must stay glyph-for-glyph aligned with the
 * textarea on top of it.
 */
export type Token = { text: string; cls: string };

const KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "delete",
  "else",
  "export",
  "extends",
  "for",
  "from",
  "function",
  "if",
  "implements",
  "import",
  "in",
  "interface",
  "let",
  "new",
  "of",
  "return",
  "switch",
  "throw",
  "try",
  "type",
  "typeof",
  "var",
  "while",
]);

const LITERALS = new Set(["true", "false", "null", "undefined", "NaN"]);

const PRIMITIVES = new Set([
  "any",
  "boolean",
  "never",
  "number",
  "string",
  "unknown",
  "void",
]);

const CODE_TOKEN =
  /(\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$\u3131-\uD79D][\w$\u3131-\uD79D]*)|(\s+)|([\s\S])/g;

function classifyWord(word: string, rest: string): string {
  if (KEYWORDS.has(word)) return "text-syn-key";
  if (LITERALS.has(word)) return "text-syn-const";
  if (PRIMITIVES.has(word)) return "text-syn-type";
  if (/^\s*\(/.test(rest)) return "text-syn-fn";
  if (/^[A-Z]/.test(word)) return "text-syn-type";
  return "text-syn-var";
}

function tokenizeCode(source: string, json: boolean): Token[] {
  const tokens: Token[] = [];
  CODE_TOKEN.lastIndex = 0;

  let match = CODE_TOKEN.exec(source);
  while (match !== null) {
    const [text, comment, string, number, word, space] = match;
    const rest = source.slice(CODE_TOKEN.lastIndex);

    if (comment) {
      tokens.push({ text, cls: "text-syn-comment" });
    } else if (string) {
      const isKey = json && /^\s*:/.test(rest);
      tokens.push({ text, cls: isKey ? "text-syn-var" : "text-syn-str" });
    } else if (number) {
      tokens.push({ text, cls: "text-syn-num" });
    } else if (word) {
      tokens.push({
        text,
        cls: json
          ? LITERALS.has(word)
            ? "text-syn-const"
            : "text-syn-str"
          : classifyWord(word, rest),
      });
    } else if (space) {
      tokens.push({ text, cls: "" });
    } else {
      tokens.push({ text, cls: "text-syn-punct" });
    }

    match = CODE_TOKEN.exec(source);
  }

  return tokens;
}

const INLINE_TOKEN = /(`[^`\n]*`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]*\]\([^)\n]*\))/g;

function pushInline(text: string, base: string, tokens: Token[]) {
  INLINE_TOKEN.lastIndex = 0;
  let cursor = 0;
  let match = INLINE_TOKEN.exec(text);

  while (match !== null) {
    if (match.index > cursor) {
      tokens.push({ text: text.slice(cursor, match.index), cls: base });
    }

    const [value, code, bold, italic] = match;
    let cls = "text-syn-const";
    if (code) cls = "text-syn-str";
    else if (bold) cls = "text-white";
    else if (italic) cls = "text-code-fg";

    tokens.push({ text: value, cls });
    cursor = match.index + value.length;
    match = INLINE_TOKEN.exec(text);
  }

  if (cursor < text.length) {
    tokens.push({ text: text.slice(cursor), cls: base });
  }
}

function tokenizeMarkdown(source: string): Token[] {
  const tokens: Token[] = [];
  let inFence = false;

  source.split("\n").forEach((line, index) => {
    if (index > 0) tokens.push({ text: "\n", cls: "" });

    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      tokens.push({ text: line, cls: "text-syn-comment" });
      return;
    }

    if (inFence) {
      tokens.push({ text: line, cls: "text-syn-str" });
      return;
    }

    const heading = /^(#{1,6}\s+)(.*)$/.exec(line);
    if (heading) {
      tokens.push({ text: heading[1], cls: "text-syn-key" });
      pushInline(heading[2], "text-white", tokens);
      return;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      tokens.push({ text: line, cls: "text-syn-comment" });
      return;
    }

    const quote = /^(\s*>\s?)(.*)$/.exec(line);
    if (quote) {
      tokens.push({ text: quote[1], cls: "text-syn-key" });
      pushInline(quote[2], "text-syn-comment", tokens);
      return;
    }

    const task = /^(\s*[-*]\s+)(\[[ xX]\])(\s*)(.*)$/.exec(line);
    if (task) {
      tokens.push({ text: task[1], cls: "text-syn-const" });
      tokens.push({ text: task[2], cls: "text-syn-fn" });
      tokens.push({ text: task[3], cls: "" });
      pushInline(task[4], "text-code-fg", tokens);
      return;
    }

    const bullet = /^(\s*(?:[-*]|\d+\.)\s+)(.*)$/.exec(line);
    if (bullet) {
      tokens.push({ text: bullet[1], cls: "text-syn-const" });
      pushInline(bullet[2], "text-code-fg", tokens);
      return;
    }

    pushInline(line, "text-code-fg", tokens);
  });

  return tokens;
}

export function tokenize(source: string, language: Language): Token[] {
  if (language === "markdown") return tokenizeMarkdown(source);
  return tokenizeCode(source, language === "json");
}

export function HighlightedCode({
  source,
  language,
}: {
  source: string;
  language: Language;
}) {
  return (
    <>
      {tokenize(source, language).map((token, i) =>
        token.cls ? (
          <span key={i} className={token.cls}>
            {token.text}
          </span>
        ) : (
          token.text
        ),
      )}
    </>
  );
}
