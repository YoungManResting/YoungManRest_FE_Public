import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getSessionUser } from "@/lib/session";

import { GAME_SEO_CONTENT, GameSeoArticle } from "./_components/game-seo-content";
import { createGameSlug, GAMES } from "@/lib/games/ai-competency-games";
import { GAME_COMPONENTS } from "./_lib/game-components";

export function generateStaticParams() {
  return GAMES.map(({ title }) => ({ gameSlug: createGameSlug(title) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ gameSlug: string }>;
}): Promise<Metadata> {
  const { gameSlug } = await params;
  const game = GAMES.find(
    ({ title }) => createGameSlug(title) === decodeURIComponent(gameSlug),
  );

  if (!game) return {};

  const content = GAME_SEO_CONTENT[game.title];
  const pagePath = `/ai-역량검사/${createGameSlug(game.title)}`;
  const title = `${game.title} AI 역량검사 게임 연습 방법 | 쉬었음.com`;

  return {
    title,
    description: content.description,
    keywords: [
      `${game.title} AI 역량검사`,
      `${game.title} 게임`,
      `${game.title} 연습`,
      "AI 역량검사 전략게임",
      "AI 역량검사 게임 연습",
    ],
    alternates: { canonical: pagePath },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description: content.description,
      url: pagePath,
      type: "website",
      locale: "ko_KR",
      images: [
        {
          url: `/images/ai-competency/${content.image}`,
          width: 1536,
          height: 1024,
          alt: `${game.title} AI 역량검사 게임 연습 - 쉬었음.com`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: content.description,
      images: [`/images/ai-competency/${content.image}`],
    },
  };
}

export default async function AiCompetencyAssessmentGamePage({
  params,
}: {
  params: Promise<{ gameSlug: string }>;
}) {
  const { gameSlug } = await params;
  const decodedGameSlug = decodeURIComponent(gameSlug);
  const game = GAMES.find(({ title }) => createGameSlug(title) === decodedGameSlug);

  if (!game) {
    notFound();
  }

  const content = GAME_SEO_CONTENT[game.title];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };

  const Game = GAME_COMPONENTS[game.gameKey];

  if (!Game) {
    notFound();
  }

  const user = await getSessionUser();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <h1 className="text-balance text-center text-[24px] font-bold leading-[1.3] tracking-[-0.03em] text-[#1d1d1f] md:text-[34px] md:leading-[1.18]">
        {game.title} - AI 역량검사
      </h1>
      <Game isLoggedIn={Boolean(user?.authenticated)} />
      <GameSeoArticle gameTitle={game.title} content={content} />
    </>
  );
}
