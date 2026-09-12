import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_ORIGIN } from "@/lib/site";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";
import { WHAT_IS_LOCALES, whatIsHref, type WhatIsLocale } from "@/lib/what-is/locales";
import { getLocalizedWhatIsArticles, getWhatIsPublicLocales } from "@/lib/what-is/localized-api";
import { WhatIsLanguageLinks } from "@/components/what-is/what-is-language-links";
import { WhatIsRecentArticles } from "@/components/what-is/what-is-recent-articles";
import { WhatIsHero } from "@/components/what-is/what-is-hero";
import { WhatIsFaq } from "@/components/what-is/what-is-faq";

export async function localizedIndexMetadata(locale: WhatIsLocale): Promise<Metadata> {
  const locales = await getWhatIsPublicLocales();
  if (!locales.includes(locale)) notFound();
  const copy = WHAT_IS_COPY[locale];
  const url = `${SITE_ORIGIN}${whatIsHref(locale)}`;
  const title = `What Is: ${copy.tagline} - 쉬었음.com`;
  return {
    title, description: copy.description, keywords: [],
    alternates: { canonical: url, languages: {
      ...Object.fromEntries(locales.map(l => [WHAT_IS_LOCALES[l].tag, `${SITE_ORIGIN}${whatIsHref(l)}`])),
      "x-default": `${SITE_ORIGIN}/what-is`,
    } },
    openGraph: { title, description: copy.description, url, type: "website", siteName: "쉬었음.com",
      locale: WHAT_IS_LOCALES[locale].og, images: ["/images/brand/rested-social-card.png"] },
    twitter: { card: "summary_large_image", title, description: copy.description, images: ["/images/brand/rested-social-card.png"] },
  };
}

export async function LocalizedWhatIsIndex({ locale }: { locale: WhatIsLocale }) {
  const [articles, locales] = await Promise.all([getLocalizedWhatIsArticles(locale), getWhatIsPublicLocales()]);
  if (articles.length === 0) notFound();
  const copy = WHAT_IS_COPY[locale];
  const articleHref = articles[0] ? whatIsHref(locale, articles[0].slug) : undefined;
  const url = `${SITE_ORIGIN}${whatIsHref(locale)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `What Is: ${copy.tagline}`,
    description: copy.description,
    url,
    inLanguage: WHAT_IS_LOCALES[locale].tag,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: `${SITE_ORIGIN}${whatIsHref(locale, article.slug)}`,
      })),
    },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <WhatIsHero href={articleHref} locale={locale} />
    <WhatIsLanguageLinks locale={locale} alternates={locales.map(l => ({ locale: l }))} />
    <WhatIsRecentArticles articles={articles} locale={locale} title={copy.recent} maxItems={12} />
    <WhatIsFaq locale={locale} />
  </>;
}
