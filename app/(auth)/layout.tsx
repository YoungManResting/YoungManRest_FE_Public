import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#23242a]">
      <header className="sticky top-0 z-[2147483647] min-h-[52px] w-full bg-white/85 font-bold shadow-none backdrop-blur-[8px] [font-synthesis:auto]">
        <div className="flex min-h-[52px] w-full items-center px-4">
          <Link
            href="/"
            aria-label="쉬었음.com 홈으로 이동"
            className="inline-flex min-h-9 items-center gap-2 text-[rgba(26,31,41,0.89)] no-underline transition-colors hover:text-[rgba(26,31,41,0.89)] focus-visible:text-[rgba(26,31,41,0.89)] focus-visible:outline-none"
          >
            <Image
              src="/images/brand/rested-header-logo.svg"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              className="block h-[18px] w-auto shrink-0"
            />
            <span className="inline-flex min-w-0 items-end gap-1 whitespace-nowrap leading-none">
              <span className="text-lg font-bold leading-none tracking-normal">
                쉬었음
              </span>
              <span className="mb-[1.28px] inline-block text-[12.48px] font-semibold leading-none text-slate-400">
                .com
              </span>
            </span>
          </Link>
        </div>
      </header>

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
