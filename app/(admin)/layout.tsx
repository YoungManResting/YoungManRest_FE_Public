import { GoogleAnalytics } from "@next/third-parties/google";
import { AdminLayout } from "@/components/admin/admin-layout";

export default function AdminRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <AdminLayout>{children}</AdminLayout>
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
    </>
  );
}
