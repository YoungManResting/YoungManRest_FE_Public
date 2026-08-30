import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** 포트폴리오 랜딩·공개·편집 페이지의 공통 레이아웃. */
export default function PortfolioLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#05070d] [&>footer]:!bg-[#05070d] [&>header]:!bg-[#05070d]">
      <SiteHeader dark />
      <main className="flex-1">{children}</main>
      <SiteFooter dark />
    </div>
  );
}
