import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-desk">
        {children}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=EXAMPLE_ID"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
