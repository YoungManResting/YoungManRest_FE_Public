import Link from "next/link";
import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#23242a]">
      <SiteHeader minimal />

      <main className="flex flex-1">{children}</main>

      <footer className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center text-[14px] leading-5 text-[rgba(0,12,30,0.68)]">
        <Link
          href="/terms"
          className="justify-self-end underline underline-offset-2"
        >
          서비스 이용약관
        </Link>
        <span className="px-6" aria-hidden="true">
          |
        </span>
        <Link
          href="/privacy"
          className="justify-self-start underline underline-offset-2"
        >
          개인정보처리방침
        </Link>
      </footer>
    </div>
  );
}
