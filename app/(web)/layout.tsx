import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Suspense } from "react";
import { headers } from "next/headers";
import { isWhatIsLocale, WHAT_IS_LOCALES } from "@/lib/what-is/locales";

import { UserAdScript } from "@/components/layout/user-ad-script";
import { SITE_ORIGIN } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "쉬었음.com - 알고리즘이 쉬워졌음",
  description:
    "매일 한 문제, 매주 한 번의 회고. 알고리즘·코딩테스트 스터디를 만들고 일정과 코드 리뷰를 한곳에서 관리하세요.",
  keywords: [
    "알고리즘 스터디",
    "코딩테스트",
    "개발자 취준생",
    "코드 리뷰",
    "스터디 일정 관리",
  ],
  openGraph: {
    title: "쉬었음.com",
    description:
      "쉬었음이라 적고, 준비 중이라 읽는다. 개발자 취준생을 위한 알고리즘 스터디 스페이스.",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/images/brand/rested-social-card.png",
        width: 1200,
        height: 630,
        alt: "쉬었음.com",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "쉬었음.com",
    description:
      "쉬었음이라 적고, 준비 중이라 읽는다. 개발자 취준생을 위한 알고리즘 스터디 스페이스.",
    images: ["/images/brand/rested-social-card.png"],
  },
};

export default async function WebLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestedLocale = (await headers()).get("x-what-is-locale") ?? "ko";
  const language = isWhatIsLocale(requestedLocale) ? WHAT_IS_LOCALES[requestedLocale].tag : "ko";
  return (
    <html lang={language} className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-desk">
        {children}
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
        <Suspense fallback={null}>
          <UserAdScript />
        </Suspense>
      </body>
    </html>
  );
}
