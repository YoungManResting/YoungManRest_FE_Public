import Link from "next/link";

import { SiteHeader } from "@/components/layout/site-header";

export function AuthShell({
  children,
  webview = false,
}: {
  children: React.ReactNode;
  webview?: boolean;
}) {
  const pathPrefix = webview ? "/webview" : "";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#23242a]">
      <SiteHeader minimal brandHref={webview ? null : "/"} />

      <main className="flex flex-1">{children}</main>

      <footer className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center text-[14px] leading-5 text-[rgba(0,12,30,0.68)]">
        <Link
          href={`${pathPrefix}/terms`}
          className="justify-self-end underline underline-offset-2"
        >
          서비스 이용약관
        </Link>
        <span className="px-6" aria-hidden="true">
          |
        </span>
        <Link
          href={`${pathPrefix}/privacy`}
          className="justify-self-start underline underline-offset-2"
        >
          개인정보처리방침
        </Link>
      </footer>
    </div>
  );
}
