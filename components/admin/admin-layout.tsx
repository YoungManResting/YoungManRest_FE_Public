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
    redirect("/");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      {webview ? null : <SiteHeader minimal />}
      <main className="flex-1">{children}</main>
    </div>
  );
}
