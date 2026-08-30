import type { ReactNode } from "react";

import type { PortfolioDocument, PortfolioNode } from "@/lib/portfolio/types";

function renderChildren(nodes: PortfolioNode[] | undefined): ReactNode {
  return nodes?.map((node, index) => <PortfolioNodeView key={`${node.type}-${index}`} node={node} />);
}

function renderText(node: PortfolioNode): ReactNode {
  let content: ReactNode = node.text;

  node.marks?.forEach((mark) => {
    if (mark.type === "bold") content = <strong>{content}</strong>;
    if (mark.type === "italic") content = <em>{content}</em>;
    if (mark.type === "link") {
      const href = typeof mark.attrs?.href === "string" ? mark.attrs.href : "#";
      content = <a className="text-[#0071e3] underline underline-offset-4" href={href}>{content}</a>;
    }
  });

  return content;
}

function PortfolioNodeView({ node }: { node: PortfolioNode }) {
  if (node.type === "text") return renderText(node);
  if (node.type === "hardBreak") return <br />;
  if (node.type === "paragraph") return <p className="whitespace-pre-wrap">{renderChildren(node.content)}</p>;
  if (node.type === "heading") {
    const level = Number(node.attrs?.level);
    if (level === 1) return <h1 className="text-4xl font-bold tracking-[-0.05em] sm:text-5xl">{renderChildren(node.content)}</h1>;
    if (level === 2) return <h2 className="mt-12 text-2xl font-bold tracking-[-0.04em] sm:text-3xl">{renderChildren(node.content)}</h2>;
    return <h3 className="mt-8 text-xl font-semibold">{renderChildren(node.content)}</h3>;
  }
  if (node.type === "bulletList") return <ul className="list-disc space-y-2 pl-6">{renderChildren(node.content)}</ul>;
  if (node.type === "orderedList") return <ol className="list-decimal space-y-2 pl-6">{renderChildren(node.content)}</ol>;
  if (node.type === "listItem") return <li>{renderChildren(node.content)}</li>;
  if (node.type === "blockquote") return <blockquote className="border-l-4 border-[#0071e3] pl-4 text-[#5f6368]">{renderChildren(node.content)}</blockquote>;
  if (node.type === "horizontalRule") return <hr className="my-10 border-[#e5e7eb]" />;
  return renderChildren(node.content);
}

export function PortfolioDocumentView({ content }: { content: PortfolioDocument }) {
  return <div className="grid gap-5 text-[17px] leading-8 tracking-[-0.02em] text-[#37352f]">{renderChildren(content.content)}</div>;
}
