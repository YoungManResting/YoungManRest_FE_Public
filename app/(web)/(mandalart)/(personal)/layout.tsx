import { SiteHeader } from "@/components/layout/site-header";

/** 개인 만다라트는 헤더와 뷰포트를 채우는 단일 작업 영역만 제공한다. */
export default function PersonalMandalartLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-[100svh] w-full flex-col overflow-hidden bg-[#05070d] [&>div>header]:!bg-[#05070d]">
      <div className="shrink-0">
        <SiteHeader dark />
      </div>
      <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
