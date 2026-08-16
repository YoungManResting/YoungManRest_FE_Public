import Link from "next/link";

export function AuthShell({
  children,
  header,
  termsHref,
  privacyHref,
}: {
  children: React.ReactNode;
  header: React.ReactNode;
  termsHref: string;
  privacyHref: string;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#23242a]">
      {header}

      <main className="flex flex-1">{children}</main>

      <footer className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center text-[14px] leading-5 text-[rgba(0,12,30,0.68)]">
        <Link
          href={termsHref}
          className="justify-self-end underline underline-offset-2"
        >
          서비스 이용약관
        </Link>
        <span className="px-6" aria-hidden="true">
          |
        </span>
        <Link
          href={privacyHref}
          className="justify-self-start underline underline-offset-2"
        >
          개인정보처리방침
        </Link>
      </footer>
    </div>
  );
}
