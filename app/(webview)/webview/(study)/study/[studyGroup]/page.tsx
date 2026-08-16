import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WebviewWorkspace } from "@/components/study/webview-workspace";
import {
  getStudyGroup,
  getStudyGroupDocuments,
  getStudyGroupMembers,
  getStudySourceCodes,
} from "@/lib/study-group-api";
import { getSessionUser } from "@/lib/session";

async function findStudyGroup(studyGroup: string) {
  const studyGroupId = Number(studyGroup);

  if (!Number.isSafeInteger(studyGroupId)) notFound();

  const group = await getStudyGroup(studyGroupId);

  if (!group) notFound();

  return group;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}): Promise<Metadata> {
  const { studyGroup: studyGroupParam } = await params;
  const studyGroup = await findStudyGroup(studyGroupParam);

  return {
    title: `${studyGroup.studyGroupName} — 쉬었음.com`,
  };
}

export default async function WebviewStudyGroupPage({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}) {
  const { studyGroup: studyGroupParam } = await params;
  const studyGroupId = Number(studyGroupParam);

  if (!Number.isSafeInteger(studyGroupId)) notFound();

  const [studyGroup, user, studyGroupMembers, documents, sourceCodes] =
    await Promise.all([
      getStudyGroup(studyGroupId),
      getSessionUser(),
      getStudyGroupMembers(studyGroupId),
      getStudyGroupDocuments(studyGroupId),
      getStudySourceCodes(studyGroupId),
    ]);

  if (!studyGroup) notFound();

  return (
    <div className="webview-content webview-study flex h-dvh w-full flex-col overflow-hidden bg-white">
      <WebviewWorkspace
        studyGroupId={studyGroup.studyGroupId}
        studyGroupName={studyGroup.studyGroupName}
        studyGroupMembers={studyGroupMembers}
        documents={documents}
        initialSourceCodes={sourceCodes}
        currentUser={user}
      />
    </div>
  );
}
