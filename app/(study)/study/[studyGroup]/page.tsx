import type { Metadata } from "next";

import { Workspace } from "@/components/study/workspace";
import { formatStudyGroupName } from "@/lib/study-group";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}): Promise<Metadata> {
  const { studyGroup } = await params;

  return {
    title: `${formatStudyGroupName(studyGroup)} — 쉬었음.com`,
  };
}

export default async function StudyGroupPage({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}) {
  const { studyGroup } = await params;

  return <Workspace studyGroupName={formatStudyGroupName(studyGroup)} />;
}
