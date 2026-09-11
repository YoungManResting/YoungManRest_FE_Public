import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WhatIsArticle } from "@/components/what-is/what-is-article";
import { WhatIsBreadcrumb } from "@/components/what-is/what-is-breadcrumb";
import { WhatIsTableOfContents } from "@/components/what-is/what-is-table-of-contents";
import {
  getWhatIsArticle,
  getWhatIsArticleTitle,
  getWhatIsTableOfContents,
} from "@/lib/what-is/articles";

type WhatIsDetailPageProps = {
  params: Promise<{ slug: string }>;
};

const WHAT_IS_TITLE = "What Is - 쉬었음.com";

export async function generateMetadata({
  params,
}: WhatIsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const markdown = await getWhatIsArticle(slug);

  if (!markdown) {
    notFound();
  }

  return {
    title: `${getWhatIsArticleTitle(markdown) ?? slug} - ${WHAT_IS_TITLE}`,
  };
}

export default async function WhatIsDetailPage({
  params,
}: WhatIsDetailPageProps) {
  const { slug } = await params;
  const markdown = await getWhatIsArticle(slug);

  if (!markdown) {
    notFound();
  }

  const tableOfContents = getWhatIsTableOfContents(markdown);
  const articleTitle = getWhatIsArticleTitle(markdown) ?? slug;

  return (
    <div className="mx-auto w-full max-w-[740px] break-keep px-5 pt-10 [overflow-wrap:anywhere]">
      <WhatIsBreadcrumb currentTitle={articleTitle} />
      <WhatIsArticle markdown={markdown} tableOfContents={tableOfContents} />
      <WhatIsTableOfContents items={tableOfContents} />
    </div>
  );
}
