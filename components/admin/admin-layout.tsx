import { redirect } from "next/navigation";

import { AdminNav, type AdminNavItem } from "@/components/admin/admin-nav";
import { getSessionUser } from "@/lib/session";

export async function AdminLayout({
  children,
  header,
  homeHref,
  navigationItems,
}: Readonly<{
  children: React.ReactNode;
  header: React.ReactNode;
  homeHref: string;
  navigationItems: AdminNavItem[];
}>) {
  const user = await getSessionUser();

  if (!user?.isAdmin) {
    redirect(homeHref);
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      {header}
      <main className="flex min-h-0 min-w-0 flex-1 bg-white">
        <div className="grid min-h-0 flex-1 grid-cols-[max-content_minmax(0,1fr)] items-stretch max-md:grid-cols-1 max-md:grid-rows-[auto_minmax(0,1fr)]">
          <aside className="min-h-0 w-max max-w-full min-w-0 border-r border-slate-200 bg-white max-md:w-full max-md:border-r-0 max-md:border-b">
            <AdminNav items={navigationItems} />
          </aside>
          <div className="flex min-h-0 min-w-0 flex-col bg-white">
            <div className="grid min-h-0 w-full flex-1 gap-6 [&>*]:w-full">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
