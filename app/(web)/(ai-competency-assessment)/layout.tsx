import { SiteHeader } from "@/components/layout/site-header";

export default function AiCompetencyAssessmentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-dvh min-h-[592px] w-full flex-col overflow-hidden bg-white">
      <SiteHeader />
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
