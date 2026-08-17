import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** 모든 폼 페이지가 공유하는 최대 700px 폭의 단일 컬럼 레이아웃. */
export default function FormLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col break-keep bg-white [overflow-wrap:anywhere]">
      <SiteHeader minimal brandHref="/" />
      <main className="mx-auto w-full max-w-[700px] flex-1 px-5 pb-24 pt-14 max-[480px]:pb-16 max-[480px]:pt-9">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
