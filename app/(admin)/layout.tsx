import { redirect } from "next/navigation";

import { SiteHeader } from "@/components/layout/site-header";
import { getSessionUser } from "@/lib/session";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  if (!user?.isAdmin) {
    redirect("/");
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader minimal />
      <main className="flex-1">{children}</main>
    </div>
  );
}
