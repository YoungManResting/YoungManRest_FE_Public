import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "마이페이지 — 쉬었음.com",
  robots: {
    index: false,
    follow: false,
  },
};

/** 목업 단계: 라우팅 확인용 빈 페이지. 디자인은 추후 작업. */
export default function MyPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader />
      <main className="flex-1 px-5 py-8">
        <h1 className="text-[20px] font-semibold">마이페이지</h1>
      </main>
    </div>
  );
}
