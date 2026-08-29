import { SiteHeader } from "@/components/layout/site-header";

export default function MandalartLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader />
      {children}
    </div>
  );
}
