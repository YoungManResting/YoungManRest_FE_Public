import { cookies } from "next/headers";

import type {
  StudyGroupDocument,
  StudyGroupInvitation,
  StudyGroupListItem,
  StudyGroupMember,
  StudySourceCodeSummary,
} from "@/lib/study/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

type StudyGroupListResponse = {
  studyGroups: StudyGroupListItem[];
};

type StudyGroupInvitationListResponse = {
  invitations: StudyGroupInvitation[];
};

type StudyGroupMemberListResponse = {
  members: StudyGroupMember[];
};

type StudyGroupDocumentListResponse = {
  documents: StudyGroupDocument[];
};

type StudySourceCodeListResponse = {
  sourceCodes: StudySourceCodeSummary[];
};

export class StudyGroupApiError extends Error {
  constructor(public readonly status: number) {
    super(
      status === 401
        ? "로그인이 필요합니다."
        : status === 403
          ? "스터디에 접근할 권한이 없습니다."
          : status === 404
            ? "스터디를 찾을 수 없습니다."
            : "스터디 정보를 불러오지 못했습니다.",
    );
    this.name = "StudyGroupApiError";
  }
}

async function get<T>(path: string): Promise<T> {
  const cookie = (await cookies()).toString();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  if (!response.ok) throw new StudyGroupApiError(response.status);
  return response.json() as Promise<T>;
}

export async function getStudyGroups(): Promise<StudyGroupListItem[]> {
  const { studyGroups } = await get<StudyGroupListResponse>(
    "/api/study-groups?size=100",
  );
  return studyGroups;
}

export async function getStudyGroup(studyGroupId: number) {
  const studyGroups = await getStudyGroups();

  return studyGroups.find((group) => group.studyGroupId === studyGroupId);
}

export async function getStudyGroupMembers(
  studyGroupId: number,
): Promise<StudyGroupMember[]> {
  const { members } = await get<StudyGroupMemberListResponse>(
    `/api/study-groups/${studyGroupId}/members`,
  );
  return members;
}

export async function getStudyGroupDocuments(
  studyGroupId: number,
): Promise<StudyGroupDocument[]> {
  const { documents } = await get<StudyGroupDocumentListResponse>(
    `/api/study-groups/${studyGroupId}/documents`,
  );
  return documents;
}

export async function getStudySourceCodes(
  studyGroupId: number,
): Promise<StudySourceCodeSummary[]> {
  const { sourceCodes } = await get<StudySourceCodeListResponse>(
    `/api/study-groups/${studyGroupId}/source-codes`,
  );
  return sourceCodes;
}

export async function getReceivedStudyGroupInvitations(): Promise<
  StudyGroupInvitation[]
> {
  const { invitations } = await get<StudyGroupInvitationListResponse>(
    "/api/study-group-invitations",
  );
  return invitations;
}
