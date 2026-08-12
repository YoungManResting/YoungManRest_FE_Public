import { cookies } from "next/headers";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

export type StudyGroupListItem = {
  studyGroupId: number;
  studyGroupName: string;
  memberCount: number;
};

type StudyGroupListResponse = {
  studyGroups: StudyGroupListItem[];
};

export async function getStudyGroups(): Promise<StudyGroupListItem[]> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/study-groups?size=100`, {
      headers: cookie ? { cookie } : undefined,
      cache: "no-store",
    });

    if (!response.ok) return [];

    const { studyGroups } = (await response.json()) as StudyGroupListResponse;
    return studyGroups;
  } catch {
    return [];
  }
}

export async function getStudyGroup(studyGroupId: number) {
  const studyGroups = await getStudyGroups();

  return studyGroups.find((group) => group.studyGroupId === studyGroupId);
}
