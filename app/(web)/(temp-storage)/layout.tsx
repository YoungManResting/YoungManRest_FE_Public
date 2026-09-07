import { SiteHeader } from "@/components/layout/site-header";

export default function TempStorageLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader adminNavigationOnly />
      <main className="flex-1">{children}</main>
    </div>
  );
}
