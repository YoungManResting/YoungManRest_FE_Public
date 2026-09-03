import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { createGameSlug, GAMES } from "../_lib/games";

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

  return game ? { title: `${game.title} - AI 역량검사 무료 게임 - 쉬었음.com` } : {};
}

export default async function AiCompetencyAssessmentGamePage({
  params,
}: {
  params: Promise<{ gameSlug: string }>;
}) {
  const { gameSlug } = await params;
  const game = GAMES.find(
    ({ title }) => createGameSlug(title) === decodeURIComponent(gameSlug),
  );

  if (!game) {
    notFound();
  }

  return <div className="min-h-full bg-white" />;
}
