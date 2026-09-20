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
import { getLocalizedWhatIsArticle, getLocalizedWhatIsArticles, getWhatIsAlternates } from "@/lib/what-is/localized-api";
import { WHAT_IS_LOCALES, whatIsHref, type WhatIsLocale } from "@/lib/what-is/locales";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";
import { WhatIsLanguageLinks } from "@/components/what-is/what-is-language-links";

type WhatIsDetailPageProps = {
  params: Promise<{ slug: string; locale?: WhatIsLocale }>;
};

import { SITE_ORIGIN } from "@/lib/site";

const SOCIAL_IMAGE = "/images/brand/rested-social-card.png";
const PUBLISHER_NAME = "쉬었음.com";
const AUTHOR_NAME = "jihyukboin";
const AUTHOR_GITHUB_URL = "https://github.com/jihyukboin";

export async function generateMetadata({
  params,
}: WhatIsDetailPageProps): Promise<Metadata> {
  const { slug, locale = "ko" } = await params;
  const article = locale === "ko" ? await getWhatIsArticle(slug) : await getLocalizedWhatIsArticle(locale, slug);

  if (!article) {
    notFound();
  }

  const alternates = locale === "ko" ? await getWhatIsAlternates(article.slug)
    : (await getLocalizedWhatIsArticle(locale, slug))!.alternates;
  const languages = Object.fromEntries(alternates.map(a => [a.languageTag, `${SITE_ORIGIN}${whatIsHref(a.locale, a.slug)}`]));
  if (languages.ko) languages["x-default"] = languages.ko;
  return {
    title: `${article.metaTitle} - 쉬었음.com`,
    description: article.metaDescription,
    keywords: article.primaryKeywords,
    authors: [{ name: AUTHOR_NAME, url: AUTHOR_GITHUB_URL }],
    creator: AUTHOR_NAME,
    publisher: PUBLISHER_NAME,
    alternates: { canonical: `${SITE_ORIGIN}${whatIsHref(locale, article.slug)}`, languages },
    openGraph: {
      type: "article", title: `${article.metaTitle} - 쉬었음.com`,
      description: article.metaDescription,
      url: `${SITE_ORIGIN}${whatIsHref(locale, article.slug)}`,
      siteName: PUBLISHER_NAME,
      locale: WHAT_IS_LOCALES[locale].og,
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
  const { slug, locale = "ko" } = await params;
  const copy = WHAT_IS_COPY[locale];
  const article = locale === "ko" ? await getWhatIsArticle(slug) : await getLocalizedWhatIsArticle(locale, slug);

  if (!article) {
    notFound();
  }

  const alternates = locale === "ko" ? await getWhatIsAlternates(article.slug)
    : (await getLocalizedWhatIsArticle(locale, slug))!.alternates;
  const relatedArticles = (locale === "ko" ? await getWhatIsArticleSummaries() : await getLocalizedWhatIsArticles(locale))
    .filter((candidate) => candidate.slug !== article.slug)
    .slice(0, 3);
  const markdown = article.articleMarkdown;
  const tableOfContents = getWhatIsTableOfContents(markdown);
  const articleTitle = article.title;
  const url = `${SITE_ORIGIN}${whatIsHref(locale, article.slug)}`;
  const structuredData: Record<string, unknown>[] = [
    { "@context": "https://schema.org", "@type": "Article", headline: article.title,
      description: article.metaDescription, datePublished: article.publishedAt,
      dateModified: article.updatedAt, mainEntityOfPage: url, inLanguage: WHAT_IS_LOCALES[locale].tag,
      image: `${SITE_ORIGIN}${SOCIAL_IMAGE}`, isAccessibleForFree: true,
      author: { "@type": "Person", name: AUTHOR_NAME, url: AUTHOR_GITHUB_URL },
      publisher: { "@type": "Organization", name: PUBLISHER_NAME, url: SITE_ORIGIN } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: copy.home, item: SITE_ORIGIN },
      { "@type": "ListItem", position: 2, name: "What Is", item: `${SITE_ORIGIN}${whatIsHref(locale)}` },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ] },
  ];
  if (article.faqs.length > 0) structuredData.push({
    "@context": "https://schema.org", "@type": "FAQPage", mainEntity: article.faqs.map((faq) => ({
      "@type": "Question", name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  });

  return (
    <div className="mx-auto w-full max-w-[740px] break-keep px-5 pt-10 [overflow-wrap:anywhere]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <WhatIsLanguageLinks locale={locale} alternates={alternates} />
      <WhatIsBreadcrumb currentTitle={articleTitle} locale={locale} />
      <WhatIsArticle
        markdown={markdown}
        publishedAt={article.publishedAt}
        tableOfContents={tableOfContents}
        updatedAt={article.updatedAt}
        locale={locale}
        authorName={AUTHOR_NAME}
        authorUrl={AUTHOR_GITHUB_URL}
      />
      {article.faqs.length > 0 && (
        <section className="space-y-5 pb-12 text-[#333d4b]" aria-label={copy.faq}>
          <h2 className="text-2xl font-bold text-[#1d1d1f]">{copy.faq}</h2>
          <div className="space-y-6 rounded-2xl bg-[#f2f4f6] p-6 sm:p-8">
            {article.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-semibold text-[#1d1d1f]">{faq.question}</h3>
                <p className="mt-2 leading-7 text-[#4e5968]">{faq.answer}</p>
                {faq.citations.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center text-xs" aria-label={copy.sources}>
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
          title={copy.related}
          locale={locale}
        />
      )}
      <WhatIsTableOfContents items={tableOfContents} label={copy.contents} toggleLabel={copy.toggle} />
    </div>
  );
}
