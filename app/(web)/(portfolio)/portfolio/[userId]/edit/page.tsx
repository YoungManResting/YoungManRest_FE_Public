import { notFound, redirect } from "next/navigation";

import { PortfolioEditor } from "@/components/portfolio/portfolio-editor";
import { createPortfolioTemplate } from "@/lib/portfolio/types";
import { getSessionPortfolio, getSessionUser } from "@/lib/session";

export default async function PortfolioEditPage({ params }: PageProps<"/portfolio/[userId]/edit">) {
  const [{ userId }, user, portfolio] = await Promise.all([params, getSessionUser(), getSessionPortfolio()]);
  const requestedUserId = Number(userId);
  if (!user?.authenticated || !user.userId) redirect("/login");
  if (!Number.isSafeInteger(requestedUserId) || user.userId !== requestedUserId) notFound();

  const nickname = user.nickname ?? "나";
  const initialPortfolio = portfolio ?? {
    content: createPortfolioTemplate(),
    nickname,
    published: false,
    title: `${nickname}의 포트폴리오`,
    updatedAt: null,
    userId: user.userId,
  };

  return <PortfolioEditor initialPortfolio={initialPortfolio} />;
}
