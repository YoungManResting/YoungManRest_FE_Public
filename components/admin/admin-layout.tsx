import Link from "next/link";
import { redirect } from "next/navigation";

import { SiteHeader } from "@/components/layout/site-header";
import { getSessionUser } from "@/lib/session";

export async function AdminLayout({
  children,
  webview = false,
}: Readonly<{
  children: React.ReactNode;
  webview?: boolean;
}>) {
  const user = await getSessionUser();

  if (!user?.isAdmin) {
    redirect(webview ? "/webview" : "/");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      {webview ? null : <SiteHeader minimal />}
      <main className="flex min-h-0 min-w-0 flex-1 bg-white">
        <div className="grid min-h-0 flex-1 grid-cols-[max-content_minmax(0,1fr)] items-stretch max-md:grid-cols-1 max-md:grid-rows-[auto_minmax(0,1fr)]">
          <aside className="min-h-0 w-max max-w-full min-w-0 border-r border-slate-200 bg-white max-md:w-full max-md:border-r-0 max-md:border-b">
            <nav className="flex w-max max-w-full flex-col items-stretch gap-1 p-2.5 max-md:w-full max-md:flex-row max-md:overflow-x-auto max-md:p-2" aria-label="관리자 메뉴">
              <Link href={webview ? "/webview/admin" : "/admin"} className="relative inline-flex min-h-10 w-auto items-center justify-start gap-2 whitespace-nowrap rounded-md bg-slate-50 px-3 py-2 text-left text-[11px] font-semibold leading-5 text-slate-900 no-underline before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-blue-600 max-md:min-h-9 max-md:px-2.5 max-md:py-1.5 max-md:before:inset-x-2 max-md:before:inset-y-auto max-md:before:bottom-0 max-md:before:h-0.5 max-md:before:w-auto" aria-current="page">
                수익
              </Link>
            </nav>
          </aside>
          <div className="flex min-h-0 min-w-0 flex-col bg-white">
            <div className="grid min-h-0 w-full flex-1 gap-6 [&>*]:w-full">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
