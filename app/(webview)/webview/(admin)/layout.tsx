import { AdminLayout } from "@/components/admin/admin-layout";

export default function WebviewAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AdminLayout webview>{children}</AdminLayout>;
}
