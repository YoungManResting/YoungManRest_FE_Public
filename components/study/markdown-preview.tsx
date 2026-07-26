import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { CheckIcon } from "@/components/icons";

import type { Language } from "./data";
import { highlightToHtml } from "./highlight";

const FENCE_LANGUAGE: Record<string, Language> = {
  java: "java",
  python: "python",
  py: "python",
  markdown: "markdown",
  md: "markdown",
};

const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="text-[22px] font-semibold tracking-tight text-white">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-2 text-[17px] font-semibold text-white">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-2 text-[14.5px] font-semibold text-white/90">
      {children}
    </h3>
  ),
  p: ({ children }) => <p className="text-white/65">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-semibold text-white">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-white/80">{children}</em>,
  a: ({ children, href }) => (
    <a
      href={href || "#"}
      className="text-accent-soft underline decoration-accent-soft/40 underline-offset-2 hover:decoration-accent-soft"
    >
      {children}
    </a>
  ),
  hr: () => <hr className="border-code-border" />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-accent/60 bg-white/[0.02] py-1.5 pl-3.5 text-white/60 [&>p]:text-white/60">
      {children}
    </blockquote>
  ),
  ul: ({ children, className }) =>
    className?.includes("contains-task-list") ? (
      <ul className="list-none space-y-1.5 pl-0">{children}</ul>
    ) : (
      <ul className="list-disc space-y-1.5 pl-5 marker:text-code-line">
        {children}
      </ul>
    ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1.5 pl-5 marker:font-mono marker:text-syn-num">
      {children}
    </ol>
  ),
  li: ({ children, className }) => (
    <li className={className?.includes("task-list-item") ? "flex items-start gap-2" : ""}>
      {children}
    </li>
  ),
  input: ({ checked }) => (
    <span
      aria-hidden="true"
      className={`mt-[3px] flex size-[15px] shrink-0 items-center justify-center rounded-[4px] border ${
        checked
          ? "border-[#73c991]/60 bg-[#73c991]/15 text-[#73c991]"
          : "border-code-line/70"
      }`}
    >
      {checked && <CheckIcon className="size-2.5" />}
    </span>
  ),
  table: ({ children }) => (
    <div className="thin-scroll overflow-x-auto">
      <table className="w-full border-collapse text-[12.5px]">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-code-border bg-code-raised px-3 py-1.5 text-left font-medium text-code-dim">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-code-border px-3 py-1.5 text-white/65">
      {children}
    </td>
  ),
  pre: ({ children }) => (
    <pre className="thin-scroll overflow-x-auto rounded-lg border border-code-border bg-code-raised p-3.5 font-mono text-[12px] leading-[1.7]">
      {children}
    </pre>
  ),
  code: ({ children, className }) => {
    const fence = /language-([\w-]+)/.exec(className ?? "")?.[1];
    const language = fence ? FENCE_LANGUAGE[fence] : undefined;
    const source = String(children).replace(/\n$/, "");

    if (!language) {
      return (
        <code className="rounded border border-code-border bg-code-raised px-1.5 py-0.5 font-mono text-[12px] text-syn-str">
          {children}
        </code>
      );
    }

    return (
      <code
        className="font-mono"
        dangerouslySetInnerHTML={{ __html: highlightToHtml(source, language) }}
      />
    );
  },
};

export function MarkdownPreview({ source }: { source: string }) {
  return (
    <div className="max-w-[68ch] space-y-4 text-[13.5px] leading-relaxed text-code-fg">
      <Markdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {source}
      </Markdown>
    </div>
  );
}
