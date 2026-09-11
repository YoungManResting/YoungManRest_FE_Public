import type { Metadata } from "next";

import { LandingHero } from "@/components/landing/landing-hero";
import { WhatIsFaq } from "@/components/what-is/what-is-faq";
import { WhatIsRecentArticles } from "@/components/what-is/what-is-recent-articles";
import { getWhatIsArticleSummaries } from "@/lib/what-is/articles";

export const metadata: Metadata = {
  title: "What Is - 쉬었음.com",
};

export default async function WhatIsPage() {
  const articles = await getWhatIsArticleSummaries();
  const articleHref = articles[0]
    ? `/what-is/${encodeURIComponent(articles[0].slug)}`
    : undefined;

  return (
    <>
      <LandingHero
        text={"What Is\n기술을 쉽게 이해합니다."}
        href={articleHref}
        actionLabel="읽어보기"
        animated={false}
        description={[
          "개발을 배우다 보면 오픈소스는 무엇인지, GitHub는 왜 필요한지처럼 익숙하지만 선뜻 설명하기 어려운 질문을 자주 만나게 됩니다. 검색 결과와 용어는 많지만, 개념이 등장한 이유와 실제로 어떻게 쓰이는지까지 한 번에 이해하기는 쉽지 않습니다.",
          "What Is는 사람들이 한 번쯤 궁금해했던 기술 주제를 읽기 쉽게 풀어낸 페이지입니다. 한 주제의 뜻부터 배경, 작동 방식, 활용 사례와 한계까지 차근차근 살펴보며, 다음 문서와 대화를 더 잘 이해할 수 있는 출발점을 만듭니다.",
        ]}
      />
      <WhatIsRecentArticles articles={articles} />
      <WhatIsFaq />
    </>
  );
}
