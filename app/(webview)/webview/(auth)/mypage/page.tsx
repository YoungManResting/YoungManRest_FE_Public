import type { Metadata } from "next";

import { AccountPanel } from "@/components/my-page/account-panel";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "마이페이지 - 쉬었음.com",
};

export default async function WebviewMyPage() {
  const user = await getSessionUser();

  return (
    <div className="webview-content mx-auto w-full max-w-[640px] flex-1 px-5 py-12 sm:py-16">
      <h1 className="text-[30px] font-bold tracking-[-0.04em] text-[#333d4b] sm:text-[32px]">
        마이페이지
      </h1>
      <div className="mt-9">
        <AccountPanel user={user} redirectHref="/webview/login" />
      </div>
    </div>
  );
}
