import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PortfolioDocumentView } from "@/components/portfolio/portfolio-document";
import { createPortfolioTemplate } from "@/lib/portfolio/types";
import { getPublicPortfolio, getSessionPortfolio, getSessionUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/portfolio/[userId]">): Promise<Metadata> {
  const { userId } = await params;
  const portfolio = await getPublicPortfolio(Number(userId));

  return {
    title: portfolio ? `${portfolio.title} - 쉬었음.com` : "포트폴리오 - 쉬었음.com",
  };
}

export default async function PortfolioProfilePage({ params }: PageProps<"/portfolio/[userId]">) {
  const [{ userId }, user] = await Promise.all([params, getSessionUser()]);
  const requestedUserId = Number(userId);
  if (!Number.isSafeInteger(requestedUserId)) notFound();

  const isOwner = user?.userId === requestedUserId;
  const portfolio = isOwner ? await getSessionPortfolio() : await getPublicPortfolio(requestedUserId);
  if (!portfolio && !isOwner) notFound();

  const nickname = portfolio?.nickname ?? user?.nickname ?? "나";
  const content = portfolio?.content ?? createPortfolioTemplate();
  const title = portfolio?.title ?? `${nickname}의 포트폴리오`;

  return (
    <article className="mx-auto min-h-[calc(100svh-52px)] w-full max-w-4xl px-6 py-16 sm:px-10 sm:py-24">
      <div className="mb-12 flex items-center justify-between gap-4">
        <p className="text-sm font-semibold tracking-[-0.02em] text-[#0071e3]">{nickname}</p>
        {isOwner ? (
          <Link className="rounded-full border border-[#d1d5db] px-4 py-2 text-sm font-semibold" href={`/portfolio/${requestedUserId}/edit`}>
            편집하기
          </Link>
        ) : null}
      </div>
      <h1 className="mb-10 text-4xl font-bold tracking-[-0.05em] text-[#242321] sm:text-5xl">{title}</h1>
      <PortfolioDocumentView content={content} />
    </article>
  );
}
