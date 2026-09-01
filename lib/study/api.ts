import { csrfHeader, request } from "@/lib/api-client";
import type {
  CodeExecutionLanguage,
  CodeExecutionResult,
  CollaborationTicket,
  ScheduleAgentWeek,
  SourceCodeComment,
  SourceCodeAnalysis,
  SourceCodeAnalysisUsage,
  SourceCodeMemo,
  StudyGroupCreateInput,
  StudyGroupCreateResponse,
  StudyGroupInvitation,
  StudySourceCodeSummary,
} from "@/lib/study/types";

type StudyGroupInvitationListResponse = {
  invitations: StudyGroupInvitation[];
};

export async function createStudyGroup(input: StudyGroupCreateInput) {
  return request<StudyGroupCreateResponse>("/api/study-groups", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function executeStudyCode(
  studyGroupId: number,
  input: {
    language: CodeExecutionLanguage;
    sourceCode: string;
    standardInput: string;
  },
) {
  return request<CodeExecutionResult>(
    `/api/study-groups/${studyGroupId}/code-executions`,
    {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
}

export async function createCollaborationTicket(
  studyGroupId: number,
  documentId: number,
) {
  return request<CollaborationTicket>(
    `/api/study-groups/${studyGroupId}/documents/${documentId}/collaboration-ticket`,
    {
      method: "POST",
      headers: await csrfHeader(),
    },
  );
}

export async function createSourceCodeCollaborationTicket(
  studyGroupId: number,
  sourceCodeId: number,
) {
  return request<CollaborationTicket>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/collaboration-ticket`,
    {
      method: "POST",
      headers: await csrfHeader(),
    },
  );
}

export async function createSourceCodeCommentCollaborationTicket(
  studyGroupId: number,
  sourceCodeId: number,
) {
  return request<CollaborationTicket>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/comment-collaboration-ticket`,
    {
      method: "POST",
      headers: await csrfHeader(),
    },
  );
}

export async function getSourceCodeComments(
  studyGroupId: number,
  sourceCodeId: number,
) {
  return request<{ comments: SourceCodeComment[] }>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/comments`,
  );
}

export async function createSourceCodeComment(
  studyGroupId: number,
  sourceCodeId: number,
  content: string,
) {
  return request<SourceCodeComment>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/comments`,
    {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    },
  );
}

export async function getStudySourceCodes(studyGroupId: number) {
  return request<{ sourceCodes: StudySourceCodeSummary[] }>(
    `/api/study-groups/${studyGroupId}/source-codes`,
  );
}

export async function updateStudySourceCodeLanguage(
  studyGroupId: number,
  sourceCodeId: number,
  language: CodeExecutionLanguage,
) {
  return request<void>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}`,
    {
      method: "PATCH",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ language }),
    },
  );
}

export async function updateStudySourceCodeCompletion(
  studyGroupId: number,
  sourceCodeId: number,
  completed: boolean,
) {
  return request<void>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/completion`,
    {
      method: "PATCH",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    },
  );
}

export async function getSourceCodeMemo(
  studyGroupId: number,
  sourceCodeId: number,
) {
  return request<SourceCodeMemo>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/memo`,
  );
}

export async function updateSourceCodeMemo(
  studyGroupId: number,
  sourceCodeId: number,
  memo: SourceCodeMemo,
) {
  return request<SourceCodeMemo>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/memo`,
    {
      method: "PUT",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify(memo),
    },
  );
}

export async function getSourceCodeAnalyses(
  studyGroupId: number,
  sourceCodeId: number,
) {
  return request<{ analyses: SourceCodeAnalysis[] }>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/analyses`,
  );
}

export async function createSourceCodeAnalysis(
  studyGroupId: number,
  sourceCodeId: number,
  sourceCode: string,
) {
  return request<SourceCodeAnalysis>(
    `/api/study-groups/${studyGroupId}/source-codes/${sourceCodeId}/analyses`,
    {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ sourceCode }),
    },
  );
}

export async function getSourceCodeAnalysisUsage(studyGroupId: number) {
  return request<SourceCodeAnalysisUsage>(
    `/api/study-groups/${studyGroupId}/source-code-analysis-usage`,
  );
}

export async function sendScheduleAgentMessage(
  studyGroupId: number,
  input: {
    sessionId: string;
    message: string;
    currentWeek: ScheduleAgentWeek;
  },
) {
  return request<{ message: string }>(
    `/api/study-groups/${studyGroupId}/schedule-agent/messages`,
    {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
}

export async function updateStudyGroupName(
  studyGroupId: number,
  studyGroupName: string,
) {
  return request<void>(`/api/study-groups/${studyGroupId}`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ StudyGroupName: studyGroupName }),
  });
}

export async function deleteStudyGroup(studyGroupId: number) {
  return request<void>(`/api/study-groups/${studyGroupId}`, {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}

export async function leaveStudyGroup(studyGroupId: number) {
  return request<void>(`/api/study-groups/${studyGroupId}/members/me`, {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}

export async function transferStudyGroupOwnership(
  studyGroupId: number,
  userId: number,
) {
  return request<void>(`/api/study-groups/${studyGroupId}/owner`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
}

export function getSentStudyGroupInvitations(studyGroupId: number) {
  return request<StudyGroupInvitationListResponse>(
    `/api/study-groups/${studyGroupId}/invitations`,
  );
}

export async function inviteToStudyGroup(
  studyGroupId: number,
  nickname: string,
) {
  return request<void>(`/api/study-groups/${studyGroupId}/invitations`, {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ nickname }),
  });
}

export async function respondToStudyGroupInvitation(
  invitationId: number,
  response: "accept" | "reject",
) {
  return request<void>(
    `/api/study-group-invitations/${invitationId}/${response}`,
    {
      method: "POST",
      headers: await csrfHeader(),
    },
  );
}
