import type { ComponentPropsWithoutRef } from "react";
import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import type { WhatIsTableOfContentsItem } from "@/lib/what-is/articles";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";
import { WHAT_IS_LOCALES, type WhatIsLocale } from "@/lib/what-is/locales";

function WhatIsTable({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="my-6 overflow-x-auto pb-2">
      <table
        {...props}
        className="w-full min-w-[560px] border-collapse"
      >
        {children}
      </table>
    </div>
  );
}

export function WhatIsArticle({
  markdown,
  publishedAt,
  tableOfContents,
  updatedAt,
  locale = "ko",
  authorName,
  authorUrl,
}: {
  markdown: string;
  publishedAt: string;
  tableOfContents: WhatIsTableOfContentsItem[];
  updatedAt: string;
  locale?: WhatIsLocale;
  authorName: string;
  authorUrl: string;
}) {
  const copy = WHAT_IS_COPY[locale];
  const h2Items = tableOfContents.filter((item) => item.level === 2);
  const h3Items = tableOfContents.filter((item) => item.level === 3);
  let h2Index = 0;
  let h3Index = 0;
  const dateFormatter = new Intl.DateTimeFormat(WHAT_IS_LOCALES[locale].tag, {
    dateStyle: "long",
    timeZone: "Asia/Seoul",
  });
  const publishedDate = dateFormatter.format(new Date(publishedAt));
  const updatedDate = dateFormatter.format(new Date(updatedAt));
  return (
    <article className="min-h-full space-y-7 bg-white pb-12 text-[17px] leading-[1.8] tracking-[-0.01em] text-[#333d4b] outline-none sm:pb-16 [&_code]:rounded-md [&_code]:bg-[#f2f4f6] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_h1]:mb-3 [&_h1]:mt-0 [&_h1]:text-[32px] [&_h1]:font-bold [&_h1]:leading-[1.3] [&_h1]:tracking-tight [&_h1]:text-[#1a1f29] [&_h2]:mb-4 [&_h2]:mt-12 [&_h2]:scroll-mt-[120px] [&_h2]:text-[24px] [&_h2]:font-bold [&_h2]:leading-[1.4] [&_h2]:tracking-tight [&_h2]:text-[#1a1f29] [&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:scroll-mt-[120px] [&_h3]:text-[19px] [&_h3]:font-bold [&_h3]:leading-[1.5] [&_h3]:text-[#1a1f29] [&_img]:h-auto [&_img]:max-w-full [&_katex-display]:my-6 [&_katex-display]:overflow-x-auto [&_katex-display]:overflow-y-hidden [&_katex]:text-[1.05em] [&_li]:my-1 [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-0 [&_p+p]:mt-7 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#f2f4f6] [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-6 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_td]:border [&_td]:border-[#e5e7eb] [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-[#e5e7eb] [&_th]:bg-[#f8fafc] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6 max-sm:[&_h1]:text-[28px] max-sm:[&_h2]:text-[22px] max-sm:[&_h3]:text-[18px] max-sm:[&_ol]:pl-5 max-sm:[&_td]:px-2 max-sm:[&_td]:text-sm max-sm:[&_th]:px-2 max-sm:[&_th]:text-sm max-sm:[&_ul]:pl-5">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <>
              <h1>{children}</h1>
              <div
                aria-label={copy.articleInfo}
                className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#e5e8eb] pb-5 text-sm text-[#6b7684]"
              >
                <span>{copy.author} <a className="font-semibold text-[#4e5968] hover:underline" href={authorUrl} rel="noreferrer" target="_blank">{authorName}</a></span>
                <span aria-hidden="true">·</span>
                <time dateTime={publishedAt}>{copy.published} {publishedDate}</time>
                {updatedDate !== publishedDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={updatedAt}>{copy.updated} {updatedDate}</time>
                  </>
                )}
              </div>
            </>
          ),
          h2: ({ children }) => <h2 id={h2Items[h2Index++]?.id}>{children}</h2>,
          h3: ({ children }) => <h3 id={h3Items[h3Index++]?.id}>{children}</h3>,
          a: ({ children, href, ...props }) => (
            <a
              {...props}
              className="mx-1 inline-flex items-center gap-1 rounded-md bg-[#eef6ff] px-1.5 py-0.5 align-baseline text-xs font-semibold leading-5 text-[#2574c7] no-underline transition-colors hover:bg-[#dceeff]"
              href={href}
              rel="noreferrer"
              target="_blank"
            >
              <span>{children}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ),
          table: WhatIsTable,
        }}
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
