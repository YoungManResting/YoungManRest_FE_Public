import type { TodoDraft, TodoItem } from "@/lib/todo-types";

export type Repository = {
  owner: string;
  name: string;
  url: string;
  defaultBranch: string;
  visibility: "private" | "public";
};

export type CurrentUser = {
  authenticated: boolean;
  registrationPending: boolean;
  userId: number | null;
  nickname: string | null;
  isAdmin: boolean;
  adsEnabled: boolean;
  oauthProvider: "GOOGLE" | "APPLE" | "GITHUB" | null;
  githubLogin: string | null;
  githubAvatarUrl: string | null;
  onboardingCompleted: boolean;
  repository: Repository | null;
};

export type RegistrationInput = {
  nickname: string;
};

export type StudyGroupCreateInput = {
  name: string;
  description: string;
};

export type StudyGroupCreateResponse = {
  studyGroupId: number;
};

export type CodeExecutionLanguage = "JAVA" | "PYTHON";

export type CodeExecutionStatus =
  | "SUCCESS"
  | "COMPILE_ERROR"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED"
  | "MEMORY_LIMIT_EXCEEDED"
  | "OUTPUT_LIMIT_EXCEEDED"
  | "SYSTEM_ERROR";

export type CodeExecutionResult = {
  executionId: number;
  status: CodeExecutionStatus;
  stdout: string;
  stderr: string;
  exitCode: number | null;
  durationMs: number | null;
  outputTruncated: boolean;
};

export type CollaborationTicket = {
  webSocketUrl: string;
  documentName: string;
  token: string;
};

export type ScheduleAgentWeek = {
  start: string;
  end: string;
  rows: {
    date: string;
    algorithm: string;
    title: string;
    url: string;
  }[];
};

export type StudyGroupInvitation = {
  invitationId: number;
  studyGroupId: number;
  studyGroupName: string;
  nickname: string;
  createdAt: string;
};

type StudyGroupInvitationListResponse = {
  invitations: StudyGroupInvitation[];
};

export type OnboardingStart = {
  installationUrl: string;
};

type MobileLoginComplete = {
  redirectUrl: string;
};

type CsrfToken = {
  headerName: string;
  token: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.message ?? "요청을 처리하지 못했습니다.", response.status);
  }

  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

export function getCurrentUser() {
  return request<CurrentUser>("/api/users/me");
}

/** 백엔드는 CSRF 토큰을 세션에 보관하고 이 엔드포인트로만 노출한다. */
async function csrfHeader(): Promise<Record<string, string>> {
  const { headerName, token } = await request<CsrfToken>("/api/auth/csrf");

  return { [headerName]: token };
}

export async function createTodo(input: TodoDraft) {
  return request<TodoItem>("/api/todos", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updateTodo(todoId: number, input: TodoDraft) {
  return request<TodoItem>(`/api/todos/${todoId}`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updateTodoCompletion(todoId: number, completed: boolean) {
  return request<TodoItem>(`/api/todos/${todoId}/completion`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
}

export async function deleteTodo(todoId: number) {
  return request<void>(`/api/todos/${todoId}`, {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}

export async function updateTodoOrder(items: TodoItem[]) {
  return request<void>("/api/todos/order", {
    method: "PUT",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map(({ todoId, date, position }) => ({ todoId, date, position })),
    }),
  });
}

export async function completeRegistration(input: RegistrationInput) {
  return request<CurrentUser>("/api/users/registration", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function completeMobileLogin() {
  return request<MobileLoginComplete>("/api/mobile/auth/complete", {
    method: "POST",
    headers: await csrfHeader(),
  });
}

export async function startOnboarding() {
  return request<OnboardingStart>("/api/users/onboarding", {
    method: "POST",
    headers: await csrfHeader(),
  });
}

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

export async function syncStudySourceCodes(
  studyGroupId: number,
  problems: { problemKey: string; problemTitle: string }[],
) {
  return request<{ sourceCodes: import("./study-group-api").StudySourceCode[] }>(
    `/api/study-groups/${studyGroupId}/source-codes/sync`,
    {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ problems }),
    },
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

export async function inviteToStudyGroup(studyGroupId: number, nickname: string) {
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
  return request<void>(`/api/study-group-invitations/${invitationId}/${response}`, {
    method: "POST",
    headers: await csrfHeader(),
  });
}

export async function logOut() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    headers: await csrfHeader(),
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new ApiError("로그아웃하지 못했습니다.", response.status);
  }
}
