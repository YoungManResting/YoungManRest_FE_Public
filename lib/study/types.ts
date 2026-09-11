/** 스터디 API 가 주고받는 DTO — 브라우저용 `api.ts` 와 서버용 `server-api.ts` 가 함께 쓴다. */

export type StudyGroupListItem = {
  studyGroupId: number;
  studyGroupName: string;
  memberCount: number;
  currentUserRole: StudyGroupRole;
  isPrivate: boolean;
  capacity: number;
  description: string;
  /** 대표 이미지 URL. 없으면 카드가 fallback 이미지를 쓴다. */
  imageUrl?: string | null;
};

export type PublicStudyGroupListItem = {
  studyGroupId: number;
  studyGroupName: string;
  memberCount: number;
  capacity: number;
  description: string;
  imageUrl?: string | null;
};

export type StudyGroupInvitation = {
  invitationId: number;
  studyGroupId: number;
  studyGroupName: string;
  invitedUserNickname: string;
  sentAt: string;
};

export type StudyGroupJoinRequest = {
  joinRequestId: number;
  studyGroupId: number;
  studyGroupName: string;
  applicantNickname: string;
  requestedAt: string;
};

export type StudyGroupRole = "OWNER" | "ADMIN" | "MEMBER";

export type StudyGroupMember = {
  userId: number;
  nickname: string;
  role: StudyGroupRole;
};

export type StudyGroupDocument = {
  documentId: number;
  key: "README" | "SCHEDULE";
  name: string;
  content: string;
};

export type StudySourceCodeSummary = {
  sourceCodeId: number;
  ownerUserId: number;
  ownerNickname: string;
  problemKey: string;
  problemTitle: string;
  language: "JAVA" | "PYTHON";
  completed: boolean;
};

export type SourceCodeMemo = {
  timeComplexity: string;
  spaceComplexity: string;
  approach: string;
  keyIdea: string;
};

export type SourceCodeAnalysis = {
  analysisId: number;
  version: number;
  versionLabel: string;
  model: string;
  title: string;
  summary: string;
  timeComplexity: string;
  spaceComplexity: string;
  mermaidCode: string;
  createdAt: string;
};

export type SourceCodeAnalysisUsage = {
  remaining: number;
  limit: number;
};

export type SourceCodeComment = {
  id: number;
  authorId: number;
  authorNickname: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type StudyGroupCreateInput = {
  name: string;
  description: string;
  isPrivate: boolean;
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
