import { GoogleAnalytics } from "@next/third-parties/google";
import { SiteHeader } from "@/components/layout/site-header";

export default function LegalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <SiteHeader minimal />
      <main className="flex-1">{children}</main>
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!} />
    </div>
  );
}
