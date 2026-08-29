import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** 만다라트 소개 페이지의 공통 헤더·푸터 레이아웃. */
export default function MandalartLandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-[100svh] flex-1 flex-col bg-[#05070d] [&>footer]:!bg-[#05070d] [&>header]:!bg-[#05070d]">
      <SiteHeader dark />
      <main className="flex-1">{children}</main>
      <SiteFooter dark />
    </div>
  );
}
