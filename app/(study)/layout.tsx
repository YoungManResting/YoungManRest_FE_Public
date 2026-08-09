import type { Metadata } from "next";
import localFont from "next/font/local";

import {
  SiteAccountActions,
  SiteBrand,
  SiteLoginButton,
} from "@/components/layout/site-header";
import { StudyHeader } from "@/components/study/study-header";
import { getSessionUser } from "@/lib/session";

const hack = localFont({
  src: [
    { path: "../fonts/Hack-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Hack-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-study-code",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "스터디 — 쉬었음.com",
  description:
    "알고리즘 스터디를 만들고 일정과 코드 리뷰를 한곳에서 관리하는 스터디 스페이스.",
};

export default async function StudyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <div
      className={`${hack.variable} study-font relative isolate flex h-dvh min-h-[592px] w-full flex-col overflow-hidden`}
    >
      <StudyHeader
        brand={<SiteBrand dark />}
        rightActions={
          user?.authenticated ? <SiteAccountActions dark /> : <SiteLoginButton />
        }
      />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
