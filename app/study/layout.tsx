import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "스터디 — 쉬었음.com",
  description:
    "알고리즘 스터디를 만들고 일정과 코드 리뷰를 한곳에서 관리하는 스터디 스페이스.",
};

export default function StudyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="desktop grain relative isolate flex flex-1 flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
