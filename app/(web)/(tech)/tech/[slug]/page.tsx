import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TechArticle } from "@/components/tech/tech-article";
import { TechTableOfContents } from "@/components/tech/tech-table-of-contents";
import {
  getTechArticle,
  getTechArticleTitle,
  getTechTableOfContents,
} from "@/lib/tech/articles";

type TechDetailPageProps = {
  params: Promise<{ slug: string }>;
};

const TECH_BLOG_TITLE = "IT \uAE30\uC220 \uBE14\uB85C\uADF8 - \uC26C\uC5C8\uC74C.com";

export async function generateMetadata({
  params,
}: TechDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const markdown = await getTechArticle(slug);

  if (!markdown) {
    notFound();
  }

  return {
    title: `${getTechArticleTitle(markdown) ?? slug} - ${TECH_BLOG_TITLE}`,
  };
}

export default async function TechDetailPage({
  params,
}: TechDetailPageProps) {
  const { slug } = await params;
  const markdown = await getTechArticle(slug);

  if (!markdown) {
    notFound();
  }

  const tableOfContents = getTechTableOfContents(markdown);

  return (
    <>
      <TechArticle markdown={markdown} tableOfContents={tableOfContents} />
      <TechTableOfContents items={tableOfContents} />
    </>
  );
}
