import { cookies } from "next/headers";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

export type StudyGroupListItem = {
  studyGroupId: number;
  studyGroupName: string;
  memberCount: number;
  isOwner: boolean;
};

export type StudyGroupInvitation = {
  invitationId: number;
  studyGroupId: number;
  studyGroupName: string;
  nickname: string;
  createdAt: string;
};

export type StudyGroupMember = {
  userId: number;
  nickname: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
};

export type StudyGroupDocument = {
  documentId: number;
  key: "README" | "SCHEDULE";
  name: string;
  content: string;
};

export type StudySourceCode = {
  sourceCodeId: number;
  ownerUserId: number;
  ownerNickname: string;
  problemKey: string;
  problemTitle: string;
  language: "JAVA" | "PYTHON";
  content: string;
};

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
  sourceCodes: StudySourceCode[];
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

export async function getStudyGroupMembers(
  studyGroupId: number,
): Promise<StudyGroupMember[]> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/study-groups/${studyGroupId}/members`,
      {
        headers: cookie ? { cookie } : undefined,
        cache: "no-store",
      },
    );

    if (!response.ok) return [];

    const { members } = (await response.json()) as StudyGroupMemberListResponse;
    return members;
  } catch {
    return [];
  }
}

export async function getStudyGroupDocuments(
  studyGroupId: number,
): Promise<StudyGroupDocument[]> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/study-groups/${studyGroupId}/documents`,
      {
        headers: cookie ? { cookie } : undefined,
        cache: "no-store",
      },
    );

    if (!response.ok) return [];

    const { documents } = (await response.json()) as StudyGroupDocumentListResponse;
    return documents;
  } catch {
    return [];
  }
}

export async function getStudySourceCodes(
  studyGroupId: number,
): Promise<StudySourceCode[]> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/study-groups/${studyGroupId}/source-codes`,
      {
        headers: cookie ? { cookie } : undefined,
        cache: "no-store",
      },
    );

    if (!response.ok) return [];

    const { sourceCodes } = (await response.json()) as StudySourceCodeListResponse;
    return sourceCodes;
  } catch {
    return [];
  }
}

export async function getReceivedStudyGroupInvitations(): Promise<
  StudyGroupInvitation[]
> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${API_BASE_URL}/api/study-group-invitations`, {
      headers: cookie ? { cookie } : undefined,
      cache: "no-store",
    });

    if (!response.ok) return [];

    const { invitations } =
      (await response.json()) as StudyGroupInvitationListResponse;
    return invitations;
  } catch {
    return [];
  }
}
