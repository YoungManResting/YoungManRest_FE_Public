import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Workspace } from "@/components/study/workspace";
import {
  SiteAccountActions,
  SiteLoginButton,
} from "@/components/layout/site-header";
import { StudyHeader } from "@/components/study/study-header";
import {
  getStudyGroup,
  getStudyGroupDocuments,
  getStudyGroupMembers,
  getPendingStudyGroupJoinRequests,
  getPendingSentStudyGroupInvitations,
  getSourceCodeAnalyses,
  getSourceCodeAnalysisUsage,
  getStudySourceCodes,
} from "@/lib/study/server-api";
import { getSessionUser } from "@/lib/session";
import { currentWeekStart } from "@/lib/study/schedule";
import type {
  SourceCodeAnalysis,
  SourceCodeAnalysisUsage,
} from "@/lib/study/types";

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
    title: `${studyGroup.studyGroupName} - 쉬었음.com`,
  };
}

export default async function StudyGroupPage({
  params,
  searchParams,
}: {
  params: Promise<{ studyGroup: string }>;
  searchParams: Promise<{ file?: string; tab?: string }>;
}) {
  const [{ studyGroup: studyGroupParam }, { file, tab }] = await Promise.all([
    params,
    searchParams,
  ]);
  const studyGroupId = Number(studyGroupParam);

  if (!Number.isSafeInteger(studyGroupId)) notFound();

  const [studyGroup, user] = await Promise.all([
    getStudyGroup(studyGroupId),
    getSessionUser(),
  ]);

  if (!studyGroup) notFound();

  const canManage =
    studyGroup.currentUserRole === "OWNER" ||
    studyGroup.currentUserRole === "ADMIN";
  const [studyGroupMembers, documents, sourceCodes, sentInvitations, pendingJoinRequests] = await Promise.all([
    getStudyGroupMembers(studyGroupId),
    getStudyGroupDocuments(studyGroupId),
    getStudySourceCodes(studyGroupId),
    canManage ? getPendingSentStudyGroupInvitations(studyGroupId) : Promise.resolve([]),
    canManage ? getPendingStudyGroupJoinRequests(studyGroupId) : Promise.resolve([]),
  ]);

  const sourceCodeId =
    tab === "visualization" && file?.startsWith("source-")
      ? Number(file.slice("source-".length))
      : undefined;
  const activeSourceCodeId =
    sourceCodeId &&
    Number.isSafeInteger(sourceCodeId) &&
    sourceCodes.some((sourceCode) => sourceCode.sourceCodeId === sourceCodeId)
      ? sourceCodeId
      : undefined;
  let initialVisualization:
    | {
        analysis: SourceCodeAnalysis | undefined;
        sourceCodeId: number;
        usage: SourceCodeAnalysisUsage;
      }
    | undefined;

  if (activeSourceCodeId) {
    const [analyses, usage] = await Promise.all([
      getSourceCodeAnalyses(studyGroupId, activeSourceCodeId),
      getSourceCodeAnalysisUsage(studyGroupId),
    ]);
    initialVisualization = {
      analysis: analyses[0],
      sourceCodeId: activeSourceCodeId,
      usage,
    };
  }

  return (
    <>
      <StudyHeader
        rightActions={
          user?.authenticated ? <SiteAccountActions dark /> : <SiteLoginButton />
        }
        studyGroupName={studyGroup.studyGroupName}
      />
      <Workspace
        studyGroupId={studyGroup.studyGroupId}
        studyGroupName={studyGroup.studyGroupName}
        currentUserRole={studyGroup.currentUserRole}
        isPrivate={studyGroup.isPrivate}
        studyGroupMembers={studyGroupMembers}
        sentInvitations={sentInvitations}
        pendingJoinRequests={pendingJoinRequests}
        documents={documents}
        initialSourceCodes={sourceCodes}
        currentUser={user}
        initialCurrentWeekStart={currentWeekStart()}
        initialVisualization={initialVisualization}
      />
    </>
  );
}
