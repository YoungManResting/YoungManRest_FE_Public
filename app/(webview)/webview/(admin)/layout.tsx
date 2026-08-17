import { AdminLayout } from "@/components/admin/admin-layout";
import type { AdminNavItem } from "@/components/admin/admin-nav";

const WEBVIEW_ADMIN_NAVIGATION: AdminNavItem[] = [
  { label: "수익", href: "/webview/admin" },
];

export default function WebviewAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminLayout
      header={null}
      homeHref="/webview"
      navigationItems={WEBVIEW_ADMIN_NAVIGATION}
    >
      {children}
    </AdminLayout>
  );
}
