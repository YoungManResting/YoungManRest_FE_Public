import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { AccountPanel } from "@/components/mypage/account-panel";

export const metadata: Metadata = {
  title: "마이페이지 — 쉬었음.com",
  robots: {
    index: false,
    follow: false,
  },
};

/** 목업 단계: 계정 정보와 회원 탈퇴만 노출한다. 실제 데이터 연동은 추후 작업. */
export default function MyPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-code-bg text-code-fg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[900px] flex-1 px-5 py-8">
        <h1 className="text-[20px] font-semibold">마이페이지</h1>
        <div className="mt-6">
          <AccountPanel />
        </div>
      </main>
    </div>
  );
}
