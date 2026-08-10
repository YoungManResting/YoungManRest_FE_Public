import { SiteHeader } from "@/components/layout/site-header";

export default function WebviewLegalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader minimal brandHref={null} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
