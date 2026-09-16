import { SiteHeader } from "@/components/layout/site-header";

export default function VibeCoachLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafd] [--color-accent-soft:#0063c1] [--color-code-bg:#ffffff] [--color-code-border:#e4e5e6] [--color-code-panel:#fafafd]">
      <SiteHeader />
      {children}
    </div>
  );
}
