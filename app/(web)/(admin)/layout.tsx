import { AdminLayout } from "@/components/admin/admin-layout";
import type { AdminNavItem } from "@/components/admin/admin-nav";
import { SiteHeader } from "@/components/layout/site-header";

const ADMIN_NAVIGATION: AdminNavItem[] = [
  { label: "수익", href: "/admin" },
  { label: "폼", href: "/admin/forms" },
  { label: "클라우드", href: "/admin/cloud" },
  { label: "ERD", href: "/admin/erd" },
  { label: "Tech", href: "/admin/tech" },
  { label: "What Is", href: "/admin/what-is" },
];

export default function AdminRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminLayout
      header={<SiteHeader minimal />}
      homeHref="/"
      navigationItems={ADMIN_NAVIGATION}
    >
      {children}
    </AdminLayout>
  );
}
