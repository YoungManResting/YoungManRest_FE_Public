import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TechBreadcrumb } from "@/components/tech/tech-breadcrumb";

export default function TechLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[740px] flex-1 break-keep px-5 pt-10 [overflow-wrap:anywhere]">
        <TechBreadcrumb />
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
