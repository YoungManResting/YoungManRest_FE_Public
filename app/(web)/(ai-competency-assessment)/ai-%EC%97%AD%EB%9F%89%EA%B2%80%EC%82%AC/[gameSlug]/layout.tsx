import { createGameSlug, GAMES } from "../_lib/games";

export default async function AiCompetencyAssessmentGameLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ gameSlug: string }>;
}>) {
  const { gameSlug } = await params;
  const decodedGameSlug = decodeURIComponent(gameSlug);
  const gameTitle =
    GAMES.find(({ title }) => createGameSlug(title) === decodedGameSlug)?.title ?? decodedGameSlug;

  return (
    <div className="min-h-full bg-white">
      <h1 className="mx-auto w-full max-w-[900px] px-6 pt-12 text-center text-[34px] font-bold leading-[1.18] tracking-[-0.03em] text-[#1d1d1f] max-[640px]:px-5 max-[640px]:pt-10">
        {gameTitle} - AI 역량검사
      </h1>
      {children}
    </div>
  );
}
