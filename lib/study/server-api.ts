import { cookies } from "next/headers";

import type {
  SourceCodeAnalysis,
  SourceCodeAnalysisUsage,
  StudyGroupDocument,
  StudyGroupInvitation,
  StudyGroupJoinRequest,
  StudyGroupListItem,
  StudyGroupMember,
  PublicStudyGroupListItem,
  StudySourceCodeSummary,
} from "@/lib/study/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

type StudyGroupListResponse = {
  studyGroups: StudyGroupListItem[];
};

type StudyGroupInvitationListResponse = {
  invitations: StudyGroupInvitation[];
};

type StudyGroupJoinRequestListResponse = {
  joinRequests: StudyGroupJoinRequest[];
};

type PublicStudyGroupListResponse = {
  studyGroups: PublicStudyGroupListItem[];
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

type SourceCodeAnalysisListResponse = {
  analyses: SourceCodeAnalysis[];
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

async function post<T>(path: string, body: unknown): Promise<T> {
  const cookie = (await cookies()).toString();
  const csrfResponse = await fetch(`${API_BASE_URL}/api/auth/csrf`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  if (!csrfResponse.ok) throw new StudyGroupApiError(csrfResponse.status);

  const { headerName, token } = (await csrfResponse.json()) as {
    headerName: string;
    token: string;
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      ...(cookie ? { cookie } : undefined),
      [headerName]: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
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

export async function getPublicStudyGroups(): Promise<
  PublicStudyGroupListItem[]
> {
  const { studyGroups } = await get<PublicStudyGroupListResponse>(
    "/api/study-groups/public?size=100",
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

export async function getSourceCodeAnalyses(
  studyGroupId: number,
  sourceCodeId: number,
): Promise<SourceCodeAnalysis[]> {
  const { analyses } = await get<SourceCodeAnalysisListResponse>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/analyses`,
  );
  return analyses;
}

export function getSourceCodeAnalysisUsage(
  studyGroupId: number,
): Promise<SourceCodeAnalysisUsage> {
  return get<SourceCodeAnalysisUsage>(
    `/api/study-groups/${studyGroupId}/source-code-analysis-usage`,
  );
}

export function createSourceCodeAnalysis(
  studyGroupId: number,
  sourceCodeId: number,
  sourceCode: string,
): Promise<SourceCodeAnalysis> {
  return post<SourceCodeAnalysis>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/analyses`,
    { sourceCode },
  );
}

export async function getMyPendingStudyGroupInvitations(): Promise<
  StudyGroupInvitation[]
> {
  const { invitations } = await get<StudyGroupInvitationListResponse>(
    "/api/users/me/study-group-invitations",
  );
  return invitations;
}

export async function getMyPendingStudyGroupJoinRequests(): Promise<
  StudyGroupJoinRequest[]
> {
  const { joinRequests } = await get<StudyGroupJoinRequestListResponse>(
    "/api/users/me/study-group-join-requests",
  );
  return joinRequests;
}

export async function getPendingStudyGroupJoinRequests(
  studyGroupId: number,
): Promise<StudyGroupJoinRequest[]> {
  const { joinRequests } = await get<StudyGroupJoinRequestListResponse>(
    `/api/study-groups/${studyGroupId}/join-requests`,
  );
  return joinRequests;
}

export async function getPendingSentStudyGroupInvitations(
  studyGroupId: number,
): Promise<StudyGroupInvitation[]> {
  const { invitations } = await get<StudyGroupInvitationListResponse>(
    `/api/study-groups/${studyGroupId}/invitations`,
  );
  return invitations;
}
