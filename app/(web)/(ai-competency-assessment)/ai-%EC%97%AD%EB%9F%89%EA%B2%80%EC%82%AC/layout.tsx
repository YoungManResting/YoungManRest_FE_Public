import { AiCompetencyWorkspace } from "@/components/ai-competency/ai-competency-workspace";

export default function AiCompetencyAssessmentWorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AiCompetencyWorkspace>{children}</AiCompetencyWorkspace>;
}
