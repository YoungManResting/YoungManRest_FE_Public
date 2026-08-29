import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

const COMMUNITY_NAVIGATION = [
  { label: "전체", href: "/community" },
  { label: "IT이슈", href: "/community/it" },
  { label: "팀 찾기", href: "/community/team" },
];

/** 공통 헤더·푸터와 커뮤니티 본문 컨테이너를 배치하는 그룹 레이아웃. */
export default function CommunityLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col break-keep bg-white [overflow-wrap:anywhere]">
      <SiteHeader
        navigationItems={COMMUNITY_NAVIGATION}
        rightAction={
          <Link
            href="/community/write"
            className="inline-flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border-0 bg-[#3182f6] px-3 py-1.5 text-sm font-semibold leading-4 text-white"
          >
            글쓰기
          </Link>
        }
      />
      <main className="mx-auto w-full max-w-[740px] flex-1 px-5 pt-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
