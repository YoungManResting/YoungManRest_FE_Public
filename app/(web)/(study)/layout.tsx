import type { Metadata } from "next";
import localFont from "next/font/local";
import styles from "./study.module.css";
import { StudyMobileNavigationProvider } from "@/components/study/study-mobile-navigation";

const hack = localFont({
  src: [
    { path: "../fonts/Hack-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Hack-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-study-code",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "알고리즘 스터디 - 쉬었음.com",
  description:
    "알고리즘·코딩테스트 스터디를 만들고, 일정 관리와 코드 리뷰를 한곳에서 함께하세요.",
  alternates: {
    canonical: "/study",
  },
  openGraph: {
    title: "알고리즘 스터디 - 쉬었음.com",
    description:
      "알고리즘·코딩테스트 스터디를 만들고, 일정 관리와 코드 리뷰를 한곳에서 함께하세요.",
    url: "/study",
  },
};

export default function StudyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-study-workspace
      data-viewport-workspace
      data-theme="light"
      className={`${hack.variable} ${styles.workspace} relative isolate flex h-dvh w-full flex-col overflow-hidden md:min-h-[592px]`}
    >
      <StudyMobileNavigationProvider>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </StudyMobileNavigationProvider>
    </div>
  );
}
