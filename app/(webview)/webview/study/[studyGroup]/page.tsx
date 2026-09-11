import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Workspace } from "@/components/study/webview/workspace";
import {
  getStudyGroup,
  getStudyGroupDocuments,
  getStudySourceCodes,
} from "@/lib/study/server-api";
import { getSessionUser } from "@/lib/session";
import { currentWeekStart } from "@/lib/study/schedule";
import styles from "./study.module.css";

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

export default async function WebviewStudyGroupPage({
  params,
}: {
  params: Promise<{ studyGroup: string }>;
}) {
  const { studyGroup: studyGroupParam } = await params;
  const studyGroupId = Number(studyGroupParam);

  if (!Number.isSafeInteger(studyGroupId)) notFound();

  const [studyGroup, user, documents, sourceCodes] = await Promise.all([
    getStudyGroup(studyGroupId),
    getSessionUser(),
    getStudyGroupDocuments(studyGroupId),
    getStudySourceCodes(studyGroupId),
  ]);

  if (!studyGroup) notFound();

  return (
    <div
      className={`webview-content ${styles.study} flex h-dvh w-full flex-col overflow-hidden bg-white`}
    >
      <Workspace
        studyGroupId={studyGroup.studyGroupId}
        studyGroupName={studyGroup.studyGroupName}
        documents={documents}
        initialSourceCodes={sourceCodes}
        currentUser={user}
        initialCurrentWeekStart={currentWeekStart()}
      />
    </div>
  );
}
