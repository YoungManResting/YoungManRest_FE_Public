import type { Metadata } from "next";

import { WhatIsFaq } from "@/components/what-is/what-is-faq";
import { WhatIsHero } from "@/components/what-is/what-is-hero";
import { WhatIsRecentArticles } from "@/components/what-is/what-is-recent-articles";
import { SITE_ORIGIN } from "@/lib/site";
import { getWhatIsArticleSummaries } from "@/lib/what-is/articles";
import { getWhatIsPublicLocales } from "@/lib/what-is/localized-api";
import { WHAT_IS_LOCALES, whatIsHref } from "@/lib/what-is/locales";
import { WhatIsLanguageLinks } from "@/components/what-is/what-is-language-links";

const description =
  "오픈소스, GitHub, AI 역량검사처럼 익숙하지만 설명하기 어려운 기술·취업 개념을 정의부터 작동 방식, 활용 사례와 한계까지 쉽게 풀어냅니다.";
const socialImage = "/images/brand/rested-social-card.png";

const baseMetadata: Metadata = {
  title: "What Is - 쉬었음.com",
  description,
  alternates: { canonical: `${SITE_ORIGIN}/what-is` },
  openGraph: {
    title: "What Is - 쉬었음.com",
    description,
    url: `${SITE_ORIGIN}/what-is`,
    siteName: "쉬었음.com",
    locale: "ko_KR",
    type: "website",
    images: [{ url: socialImage, width: 1200, height: 630, alt: "쉬었음.com What Is" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "What Is - 쉬었음.com",
    description,
    images: [socialImage],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locales = await getWhatIsPublicLocales();
  return { ...baseMetadata, alternates: { canonical: `${SITE_ORIGIN}/what-is`, languages: {
    ...Object.fromEntries(locales.map(l => [WHAT_IS_LOCALES[l].tag, `${SITE_ORIGIN}${whatIsHref(l)}`])),
    "x-default": `${SITE_ORIGIN}/what-is`,
  } } };
}

export default async function WhatIsPage() {
  const articles = await getWhatIsArticleSummaries();
  const locales = await getWhatIsPublicLocales();
  const articleHref = articles[0]
    ? `/what-is/${encodeURIComponent(articles[0].slug)}`
    : undefined;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "What Is",
    description,
    url: `${SITE_ORIGIN}/what-is`,
    inLanguage: "ko",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: `${SITE_ORIGIN}/what-is/${encodeURIComponent(article.slug)}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <WhatIsHero href={articleHref} />
      <WhatIsLanguageLinks locale="ko" alternates={locales.map(locale => ({ locale }))} />
      <WhatIsRecentArticles articles={articles} maxItems={12} />
      <WhatIsFaq />
    </>
  );
}
