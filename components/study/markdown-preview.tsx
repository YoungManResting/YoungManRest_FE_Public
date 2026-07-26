import { CheckIcon } from "@/components/icons";

import { HighlightedCode } from "./highlight";

/**
 * Minimal markdown renderer for the preview pane: headings, lists, task
 * lists, ordered lists, quotes, fenced code, rules, and inline marks.
 */

const INLINE = /(`[^`\n]*`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]*\]\(([^)\n]*)\))/g;

function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  INLINE.lastIndex = 0;

  let cursor = 0;
  let match = INLINE.exec(text);
  let i = 0;

  while (match !== null) {
    if (match.index > cursor) {
      nodes.push(text.slice(cursor, match.index));
    }

    const [value, code, bold, italic, link, href] = match;
    const key = `${keyPrefix}-${i}`;

    if (code) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-code-border bg-code-raised px-1.5 py-0.5 font-mono text-[12px] text-syn-str"
        >
          {code.slice(1, -1)}
        </code>,
      );
    } else if (bold) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {bold.slice(2, -2)}
        </strong>,
      );
    } else if (italic) {
      nodes.push(
        <em key={key} className="italic text-white/80">
          {italic.slice(1, -1)}
        </em>,
      );
    } else if (link) {
      nodes.push(
        <a
          key={key}
          href={href || "#"}
          className="text-accent-soft underline decoration-accent-soft/40 underline-offset-2 hover:decoration-accent-soft"
        >
          {link.slice(1, link.indexOf("]"))}
        </a>,
      );
    }

    cursor = match.index + value.length;
    i += 1;
    match = INLINE.exec(text);
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));

  return nodes;
}

const HEADING_CLASS = [
  "text-[22px] font-semibold tracking-tight text-white",
  "mt-2 text-[17px] font-semibold text-white",
  "mt-2 text-[14.5px] font-semibold text-white/90",
  "text-[13.5px] font-semibold text-white/80",
];

function TaskItem({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span
        className={`mt-[3px] flex size-[15px] shrink-0 items-center justify-center rounded-[4px] border ${
          done
            ? "border-[#73c991]/60 bg-[#73c991]/15 text-[#73c991]"
            : "border-code-line/70"
        }`}
        aria-hidden="true"
      >
        {done && <CheckIcon className="size-2.5" />}
      </span>
      <span className={done ? "text-white/40 line-through" : ""}>{children}</span>
    </li>
  );
}

export function MarkdownPreview({ source }: { source: string }) {
  const lines = source.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = `b-${i}`;

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // fenced code
    if (line.trimStart().startsWith("```")) {
      const language = line.trim().slice(3).trim() === "md" ? "markdown" : "typescript";
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        body.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={key}
          className="thin-scroll overflow-x-auto rounded-lg border border-code-border bg-code-raised p-3.5 font-mono text-[12px] leading-[1.7]"
        >
          <code>
            <HighlightedCode source={body.join("\n")} language={language} />
          </code>
        </pre>,
      );
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = Math.min(heading[1].length, 4);
      const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4";
      blocks.push(
        <Tag key={key} className={HEADING_CLASS[level - 1]}>
          {inline(heading[2], key)}
        </Tag>,
      );
      i += 1;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push(<hr key={key} className="border-code-border" />);
      i += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={key}
          className="border-l-2 border-accent/60 bg-white/[0.02] py-1.5 pl-3.5 text-white/60"
        >
          {inline(body.join(" "), key)}
        </blockquote>,
      );
      continue;
    }

    // unordered / task list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: React.ReactNode[] = [];
      let n = 0;
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*[-*]\s+/, "");
        const task = /^\[([ xX])\]\s*(.*)$/.exec(text);
        const itemKey = `${key}-${n}`;

        if (task) {
          items.push(
            <TaskItem key={itemKey} done={task[1].toLowerCase() === "x"}>
              {inline(task[2], itemKey)}
            </TaskItem>,
          );
        } else {
          items.push(
            <li key={itemKey} className="flex items-start gap-2">
              <span className="mt-[7px] size-[5px] shrink-0 rounded-full bg-code-line" />
              <span>{inline(text, itemKey)}</span>
            </li>,
          );
        }

        n += 1;
        i += 1;
      }
      blocks.push(
        <ul key={key} className="space-y-1.5">
          {items}
        </ul>,
      );
      continue;
    }

    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: React.ReactNode[] = [];
      let n = 0;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const marker = /^\s*(\d+)\.\s+(.*)$/.exec(lines[i]);
        const itemKey = `${key}-${n}`;
        items.push(
          <li key={itemKey} className="flex items-start gap-2.5">
            <span className="mt-px font-mono text-[12px] text-syn-num">
              {marker?.[1]}.
            </span>
            <span>{inline(marker?.[2] ?? "", itemKey)}</span>
          </li>,
        );
        n += 1;
        i += 1;
      }
      blocks.push(
        <ol key={key} className="space-y-1.5">
          {items}
        </ol>,
      );
      continue;
    }

    // paragraph
    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*(#{1,6}\s|[-*]\s|\d+\.\s|>|```|-{3,}$)/.test(lines[i])
    ) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={key} className="text-white/65">
        {inline(paragraph.join(" "), key)}
      </p>,
    );
  }

  return (
    <div className="max-w-[68ch] space-y-4 text-[13.5px] leading-relaxed text-code-fg">
      {blocks}
    </div>
  );
}
