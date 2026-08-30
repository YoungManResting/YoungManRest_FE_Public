import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Workspace } from "@/components/study/workspace";
import {
  SiteAccountActions,
  SiteBrand,
  SiteLoginButton,
} from "@/components/layout/site-header";
import { StudyHeader } from "@/components/study/study-header";
import {
  getStudyGroup,
  getStudyGroupDocuments,
  getStudyGroupMembers,
  getStudySourceCodes,
} from "@/lib/study/server-api";
import { getSessionUser } from "@/lib/session";
import { currentWeekStart } from "@/lib/study/schedule";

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

export default async function StudyGroupPage({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}) {
  const { studyGroup: studyGroupParam } = await params;
  const studyGroupId = Number(studyGroupParam);

  if (!Number.isSafeInteger(studyGroupId)) notFound();

  const [studyGroup, user, studyGroupMembers, documents, sourceCodes] = await Promise.all([
    getStudyGroup(studyGroupId),
    getSessionUser(),
    getStudyGroupMembers(studyGroupId),
    getStudyGroupDocuments(studyGroupId),
    getStudySourceCodes(studyGroupId),
  ]);

  if (!studyGroup) notFound();

  return (
    <>
      <StudyHeader
        brand={<SiteBrand dark />}
        rightActions={
          user?.authenticated ? <SiteAccountActions dark /> : <SiteLoginButton />
        }
        studyGroupName={studyGroup.studyGroupName}
      />
      <Workspace
        studyGroupId={studyGroup.studyGroupId}
        studyGroupName={studyGroup.studyGroupName}
        isOwner={studyGroup.isOwner}
        studyGroupMembers={studyGroupMembers}
        documents={documents}
        initialSourceCodes={sourceCodes}
        currentUser={user}
        initialCurrentWeekStart={currentWeekStart()}
      />
    </>
  );
}
