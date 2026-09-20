import { SiteFooter } from "@/components/layout/site-footer";

/** 사이드패널 없이 랜딩 본문과 공통 푸터만 제공한다. */
export default function VibeCoachRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex flex-1 flex-col">
      {children}
      <SiteFooter />
    </div>
  );
}
