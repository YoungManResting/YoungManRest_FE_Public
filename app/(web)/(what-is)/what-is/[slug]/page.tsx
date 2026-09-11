import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WhatIsArticle } from "@/components/what-is/what-is-article";
import { WhatIsBreadcrumb } from "@/components/what-is/what-is-breadcrumb";
import { WhatIsRecentArticles } from "@/components/what-is/what-is-recent-articles";
import { WhatIsTableOfContents } from "@/components/what-is/what-is-table-of-contents";
import {
  getWhatIsArticle,
  getWhatIsArticleSummaries,
  getWhatIsTableOfContents,
} from "@/lib/what-is/articles";
import { formatWhatIsSourceLabel } from "@/lib/what-is/source-label";

type WhatIsDetailPageProps = {
  params: Promise<{ slug: string }>;
};

import { SITE_ORIGIN } from "@/lib/site";

const SOCIAL_IMAGE = "/images/brand/rested-social-card.png";
const PUBLISHER_NAME = "쉬었음.com";

export async function generateMetadata({
  params,
}: WhatIsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getWhatIsArticle(slug);

  if (!article) {
    notFound();
  }

  return {
    title: `${article.metaTitle} - 쉬었음.com`,
    description: article.metaDescription,
    keywords: article.primaryKeywords,
    authors: [{ name: PUBLISHER_NAME, url: SITE_ORIGIN }],
    creator: PUBLISHER_NAME,
    publisher: PUBLISHER_NAME,
    alternates: { canonical: `${SITE_ORIGIN}/what-is/${encodeURIComponent(article.slug)}` },
    openGraph: {
      type: "article", title: `${article.metaTitle} - 쉬었음.com`,
      description: article.metaDescription,
      url: `${SITE_ORIGIN}/what-is/${encodeURIComponent(article.slug)}`,
      siteName: PUBLISHER_NAME,
      locale: "ko_KR",
      images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: article.title }],
      publishedTime: article.publishedAt, modifiedTime: article.updatedAt,
    },
    twitter: {
      card: "summary_large_image", title: article.metaTitle,
      description: article.metaDescription, images: [SOCIAL_IMAGE],
    },
  };
}

export default async function WhatIsDetailPage({
  params,
}: WhatIsDetailPageProps) {
  const { slug } = await params;
  const article = await getWhatIsArticle(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = (await getWhatIsArticleSummaries())
    .filter((candidate) => candidate.slug !== article.slug)
    .slice(0, 3);
  const markdown = article.articleMarkdown;
  const tableOfContents = getWhatIsTableOfContents(markdown);
  const articleTitle = article.title;
  const url = `${SITE_ORIGIN}/what-is/${encodeURIComponent(article.slug)}`;
  const structuredData = [
    { "@context": "https://schema.org", "@type": "Article", headline: article.title,
      description: article.metaDescription, datePublished: article.publishedAt,
      dateModified: article.updatedAt, mainEntityOfPage: url,
      author: { "@type": "Organization", name: PUBLISHER_NAME, url: SITE_ORIGIN },
      publisher: { "@type": "Organization", name: PUBLISHER_NAME, url: SITE_ORIGIN } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: SITE_ORIGIN },
      { "@type": "ListItem", position: 2, name: "What Is", item: `${SITE_ORIGIN}/what-is` },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: article.faqs.map((faq) => ({
      "@type": "Question", name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })) },
  ];

  return (
    <div className="mx-auto w-full max-w-[740px] break-keep px-5 pt-10 [overflow-wrap:anywhere]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <WhatIsBreadcrumb currentTitle={articleTitle} />
      <WhatIsArticle
        markdown={markdown}
        publishedAt={article.publishedAt}
        tableOfContents={tableOfContents}
        updatedAt={article.updatedAt}
      />
      {article.faqs.length > 0 && (
        <section className="space-y-5 pb-12 text-[#333d4b]" aria-label="자주 묻는 질문">
          <h2 className="text-2xl font-bold text-[#1d1d1f]">자주 묻는 질문</h2>
          <div className="space-y-6 rounded-2xl bg-[#f2f4f6] p-6 sm:p-8">
            {article.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-semibold text-[#1d1d1f]">{faq.question}</h3>
                <p className="mt-2 leading-7 text-[#4e5968]">{faq.answer}</p>
                {faq.citations.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center text-xs" aria-label="답변 출처">
                    {faq.citations.map((citation) => (
                      <a
                        key={citation.url}
                        className="mx-1 inline-flex items-center gap-1 rounded-md bg-[#eef6ff] px-1.5 py-0.5 align-baseline text-xs font-semibold leading-5 text-[#2574c7] no-underline transition-colors hover:bg-[#dceeff]"
                        href={citation.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span>{formatWhatIsSourceLabel(citation.title, citation.url)}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {relatedArticles.length > 0 && (
        <WhatIsRecentArticles
          articles={relatedArticles}
          layout="detail"
          title="관련 게시글"
        />
      )}
      <WhatIsTableOfContents items={tableOfContents} />
    </div>
  );
}
