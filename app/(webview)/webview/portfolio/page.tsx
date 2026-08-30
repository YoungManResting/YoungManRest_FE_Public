import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PortfolioEditor } from "@/components/portfolio/portfolio-editor";
import { createPortfolioTemplate } from "@/lib/portfolio/types";
import { getSessionPortfolio, getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "포트폴리오 — 쉬었음.com",
};

/** 모바일 앱의 내 정보 탭에서 여는 개인 포트폴리오 편집 화면. */
export default async function WebviewPortfolioPage() {
  const [user, portfolio] = await Promise.all([getSessionUser(), getSessionPortfolio()]);
  if (!user?.authenticated || !user.userId) redirect("/webview/login");

  const nickname = user.nickname ?? "나";
  const initialPortfolio = portfolio ?? {
    content: createPortfolioTemplate(),
    nickname,
    published: false,
    title: `${nickname}의 포트폴리오`,
    updatedAt: null,
    userId: user.userId,
  };

  return (
    <div className="webview-content flex flex-1 bg-white">
      <PortfolioEditor initialPortfolio={initialPortfolio} />
    </div>
  );
}
