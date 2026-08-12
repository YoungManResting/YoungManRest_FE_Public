import type { Metadata } from "next";

import { AccountPanel } from "@/components/mypage/account-panel";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "마이페이지 — 쉬었음.com",
};

export default async function WebviewMyPage() {
  const user = await getSessionUser();

  return (
    <div className="webview-content mx-auto w-full max-w-[680px] flex-1 px-5 py-10 sm:py-14">
      <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#191f28]">
        마이페이지
      </h1>
      <div className="mt-9">
        <AccountPanel user={user} />
      </div>
    </div>
  );
}
