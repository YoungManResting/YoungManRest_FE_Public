import { AdminLayout } from "@/components/admin/admin-layout";

export default function WebviewAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminLayout
      header={null}
      homeHref="/webview"
      adminHref="/webview/admin"
    >
      {children}
    </AdminLayout>
  );
}
