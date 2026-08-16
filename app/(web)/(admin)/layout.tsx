import { AdminLayout } from "@/components/admin/admin-layout";
import { SiteHeader } from "@/components/layout/site-header";

export default function AdminRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminLayout
      header={<SiteHeader minimal />}
      homeHref="/"
      adminHref="/admin"
    >
      {children}
    </AdminLayout>
  );
}
