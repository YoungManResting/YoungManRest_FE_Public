import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCommunityBoards } from "@/lib/community/server-api";

/** 공통 헤더·푸터와 커뮤니티 본문 컨테이너를 배치하는 그룹 레이아웃. */
export default async function CommunityLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const boards = await getCommunityBoards();
  const navigationItems = [
    { label: "전체", href: "/community" },
    ...boards.map((board) => ({
      label: board.name,
      href: `/community/${board.slug}`,
    })),
  ];

  return (
    <div className="flex min-h-full flex-1 flex-col break-keep bg-white [overflow-wrap:anywhere]">
      <SiteHeader
        navigationItems={navigationItems}
      />
      <main className="mx-auto w-full max-w-[740px] flex-1 px-5 pt-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
