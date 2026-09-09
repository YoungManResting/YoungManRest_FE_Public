import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** 공통 헤더와 푸터를 배치하는 (site) 그룹 레이아웃. */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <SiteHeader transparent />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
