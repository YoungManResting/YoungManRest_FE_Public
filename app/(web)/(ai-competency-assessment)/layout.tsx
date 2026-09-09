import { SiteHeader } from "@/components/layout/site-header";
import { AiCompetencyMobileMenu } from "@/components/ai-competency/ai-competency-mobile-menu";

export default function AiCompetencyAssessmentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white md:min-h-[592px]">
      <SiteHeader leftAction={<AiCompetencyMobileMenu />} />
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
