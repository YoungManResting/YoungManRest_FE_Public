"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import type { WhatIsTableOfContentsItem } from "@/lib/what-is/articles";

type TableOfContentsGroup = {
  item: WhatIsTableOfContentsItem;
  children: WhatIsTableOfContentsItem[];
};

function groupTableOfContents(items: WhatIsTableOfContentsItem[]) {
  return items.reduce<TableOfContentsGroup[]>((groups, item) => {
    if (item.level === 2) {
      groups.push({ item, children: [] });
    } else {
      groups.at(-1)?.children.push(item);
    }

    return groups;
  }, []);
}

function WhatIsTableOfContentsTitle({ title }: { title: string }) {
  return (
    <ReactMarkdown
      components={{
        a: ({ children }) => <span>{children}</span>,
        p: ({ children }) => <span>{children}</span>,
      }}
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
    >
      {title}
    </ReactMarkdown>
  );
}

export function WhatIsTableOfContents({
  items,
  label = "목차",
  toggleLabel = "Toggle subheadings",
}: {
  items: WhatIsTableOfContentsItem[];
  label?: string;
  toggleLabel?: string;
}) {
  const groups = (() => groupTableOfContents(items))();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const updateActiveItem = () => {
      const scrollPosition = window.scrollY + 160;
      const activeItem = items.reduce<WhatIsTableOfContentsItem | null>(
        (current, item) => {
          const heading = document.getElementById(item.id);

          return heading && heading.offsetTop <= scrollPosition ? item : current;
        },
        null,
      );

      setActiveId(activeItem?.id ?? items[0]?.id ?? null);
    };

    const animationFrame = window.requestAnimationFrame(updateActiveItem);
    window.addEventListener("scroll", updateActiveItem, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", updateActiveItem);
    };
  }, [items]);

  const toggleGroup = (id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  return (
    <aside className="fixed left-[calc(50%+410px)] top-[120px] hidden max-h-[calc(100dvh-144px)] w-[220px] overflow-y-auto overscroll-contain pr-2 xl:block">
      <nav aria-label={label}>
        <p className="m-0 text-sm font-bold text-[#1a1f29]">{label}</p>
        <ol className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
          {groups.map((group) => {
            const expanded = expandedIds.has(group.item.id);
            const hasActiveChild = group.children.some(
              (item) => item.id === activeId,
            );
            const active = activeId === group.item.id || hasActiveChild;

            return (
              <li key={group.item.id}>
                <div className="flex items-start gap-1">
                  <a
                    href={`#${group.item.id}`}
                    className={`min-w-0 flex-1 text-[13px] font-semibold leading-5 no-underline transition-colors hover:text-[#3182f6] ${
                      active ? "text-[#3182f6]" : "text-[#4e5968]"
                    }`}
                  >
                    <WhatIsTableOfContentsTitle title={group.item.title} />
                  </a>
                  {group.children.length > 0 ? (
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-label={toggleLabel}
                      onClick={() => toggleGroup(group.item.id)}
                      className="inline-flex size-5 shrink-0 items-center justify-center rounded text-[#8b95a1] transition-colors hover:bg-[#f2f4f6] hover:text-[#3182f6]"
                    >
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  ) : null}
                </div>
                {expanded ? (
                  <ol className="m-0 mt-2 flex list-none flex-col gap-2 p-0 pl-3">
                    {group.children.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className={`block text-xs leading-5 no-underline transition-colors hover:text-[#3182f6] ${
                            activeId === item.id
                              ? "text-[#3182f6]"
                              : "text-[#8b95a1]"
                          }`}
                        >
                          <WhatIsTableOfContentsTitle title={item.title} />
                        </a>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}
