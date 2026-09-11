import type { Metadata } from "next";

import { WhatIsFaq } from "@/components/what-is/what-is-faq";
import { WhatIsHero } from "@/components/what-is/what-is-hero";
import { WhatIsRecentArticles } from "@/components/what-is/what-is-recent-articles";
import { SITE_ORIGIN } from "@/lib/site";
import { getWhatIsArticleSummaries } from "@/lib/what-is/articles";

const description =
  "오픈소스, GitHub, AI 역량검사처럼 익숙하지만 설명하기 어려운 기술·취업 개념을 정의부터 작동 방식, 활용 사례와 한계까지 쉽게 풀어냅니다.";
const socialImage = "/images/brand/rested-social-card.png";

export const metadata: Metadata = {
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

export default async function WhatIsPage() {
  const articles = await getWhatIsArticleSummaries();
  const articleHref = articles[0]
    ? `/what-is/${encodeURIComponent(articles[0].slug)}`
    : undefined;

  return (
    <>
      <WhatIsHero href={articleHref} />
      <WhatIsRecentArticles articles={articles} maxItems={12} />
      <WhatIsFaq />
    </>
  );
}
