import Link from "next/link";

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

      <aside
        aria-label="다른 AI 역량검사 전략게임"
        className="fixed left-[calc(50%+480px)] top-[120px] hidden w-[220px] max-h-[calc(100dvh-144px)] overflow-y-auto overscroll-contain rounded-xl bg-[#f2f4f6] px-6 py-5 text-[#4e5968] min-[1440px]:block"
      >
        <h2 className="m-0 text-base font-bold text-[#1a1f29]">
          다른 전략게임
        </h2>
        <nav className="mt-4" aria-label="전략게임 목록">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {GAMES.filter(({ title }) => createGameSlug(title) !== decodedGameSlug).map(
              ({ title, icon: Icon }) => (
                <li key={title}>
                  <Link
                    href={`/ai-역량검사/${createGameSlug(title)}`}
                    className="flex items-center gap-2 text-sm font-semibold leading-5 text-[#4e5968] no-underline transition-colors hover:text-[#3182f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3182f6]"
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    <span className="truncate">{title}</span>
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
