import Link from "next/link";

import type { WhatIsArticleSummary } from "@/lib/what-is/articles";
import { whatIsHref, type WhatIsLocale } from "@/lib/what-is/locales";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";

type WhatIsRecentArticlesProps = {
  articles: WhatIsArticleSummary[];
  layout?: "index" | "detail";
  maxItems?: number;
  title?: string;
  locale?: WhatIsLocale;
};

/** What Is에 최근 추가된 설명 글을 지정된 개수까지 보여 준다. */
export function WhatIsRecentArticles({
  articles,
  layout = "index",
  maxItems = 3,
  title = "최근 게시물",
  locale = "ko",
}: WhatIsRecentArticlesProps) {
  const isDetailLayout = layout === "detail";

  return (
    <section className="pb-24 pt-20 sm:pb-32 sm:pt-28">
      <div className={isDetailLayout ? "w-full" : "mx-auto w-full max-w-[1296px] px-6"}>
        <div className={isDetailLayout ? "mb-5" : "mb-10 sm:mb-12"}>
          <h2
            className={`text-2xl font-bold tracking-[-0.04em] text-[#1d1d1f] ${
              isDetailLayout ? "" : "sm:text-3xl"
            }`}
          >
            {title}
          </h2>
        </div>
        <div className={isDetailLayout ? "grid gap-4" : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
          {articles.slice(0, maxItems).map((article) => (
            <Link
              key={article.slug}
              href={whatIsHref(locale, article.slug)}
              className="group flex min-h-[248px] flex-col rounded-2xl bg-[#f2f4f6] p-6 text-[#1d1d1f] no-underline transition-colors hover:bg-[#e9ecef] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3182f6] sm:p-8"
            >
              <h3 className="text-xl font-bold leading-[1.35] tracking-[-0.04em] group-hover:underline sm:text-2xl">
                {article.title}
              </h3>
              <p className="mt-4 line-clamp-4 text-[15px] leading-[1.6] tracking-[-0.02em] text-[#4e5968] sm:text-base">
                {article.description}
              </p>
              <span className="mt-auto pt-8 text-sm font-semibold text-[#3182f6]">
                {WHAT_IS_COPY[locale].read}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
