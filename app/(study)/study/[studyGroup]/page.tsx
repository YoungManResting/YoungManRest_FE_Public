import type { Metadata } from "next";

import { Workspace } from "@/components/study/workspace";

function formatStudyGroupName(studyGroup: string) {
  let decodedStudyGroup = studyGroup;

  try {
    decodedStudyGroup = decodeURIComponent(studyGroup);
  } catch {
    // 잘못 인코딩된 세그먼트는 원문을 유지한다.
  }

  return decodedStudyGroup.replaceAll("-", " ");
}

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
