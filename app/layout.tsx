import type { Metadata } from "next";
import localFont from "next/font/local";
import { GoogleScripts } from "@/components/layout/google-scripts";
import { getSessionUser } from "@/lib/session";
import { SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "쉬었음.com — 개발자 취준생의 알고리즘 스터디 스페이스",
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
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html lang="ko" className={`${pretendard.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-desk">
        {children}
        <GoogleScripts adsEnabled={user?.adsEnabled ?? false} />
      </body>
    </html>
  );
}
