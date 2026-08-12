import { GoogleAnalytics } from "@next/third-parties/google";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { UserAdScript } from "@/components/layout/user-ad-script";

/** 공통 헤더와 푸터를 배치하는 커뮤니티 그룹 레이아웃. */
export default function CommunityLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader showNavigation={false} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
      <Suspense fallback={null}>
        <UserAdScript />
      </Suspense>
    </div>
  );
}
