import type {
  StudyGroupMember,
  StudySourceCodeSummary,
} from "@/lib/study/types";

import { parseSchedule } from "./schedule";

/** 스터디에서 지원하는 파일 종류 — Java · Python · Markdown · 일정. */
export type FileKind = "java" | "py" | "md" | "schedule" | "members";

export type Language = "java" | "python" | "markdown";
export type CodeLanguage = Exclude<Language, "markdown">;

const SOURCE_TEMPLATES: Record<CodeLanguage, string> = {
  java: "public class Solution {\n    public static void main(String[] args) {\n    }\n}\n",
  python: 'print("코드 실행 버튼을 클릭하세요")\n',
};

export function sourceTemplate(language: CodeLanguage) {
  return SOURCE_TEMPLATES[language];
}

export function isSourceTemplate(content: string) {
  return Object.values(SOURCE_TEMPLATES).includes(content);
}

export type WorkspaceFile = {
  id: string;
  name: string;
  kind: FileKind;
  language: Language;
  breadcrumbs: string[];
  content: string;
  sourceCodeId?: number;
  ownerUserId?: number;
  completed?: boolean;
};

export type TreeNode =
  | { type: "folder"; id: string; name: string; children: TreeNode[] }
  | { type: "file"; id: string };

export type StudyWorkspace = {
  files: WorkspaceFile[];
  tree: TreeNode[];
  initialActiveId: string;
  problems: SourceProblem[];
};

export type SourceProblem = {
  problemKey: string;
  problemTitle: string;
};

export function sourceProblems(scheduleSource: string): SourceProblem[] {
  const problems: SourceProblem[] = [];
  const seen = new Set<string>();

  for (const week of parseSchedule(scheduleSource)) {
    for (const problem of week.rows) {
      const problemTitle = problem.title.trim();
      const url = problem.url.trim();
      if (!problemTitle) continue;

      const problemKey = url
        ? `url:${url}`
        : `problem:${problem.date.trim()}:${problemTitle}`;
      if (seen.has(problemKey)) continue;

      seen.add(problemKey);
      problems.push({ problemKey, problemTitle });
    }
  }

  return problems;
}

export function createStudyWorkspace(
  scheduleSource: string,
  sourceCodes: StudySourceCodeSummary[],
  studyGroupMembers: StudyGroupMember[] = [],
): StudyWorkspace {
  const files: WorkspaceFile[] = [];
  const tree: TreeNode[] = [];
  const sourcesByOwner = new Map<number, StudySourceCodeSummary[]>();
  const ownerNicknames = new Map<number, string>();
  for (const sourceCode of sourceCodes) {
    const sources = sourcesByOwner.get(sourceCode.ownerUserId) ?? [];
    sources.push(sourceCode);
    sourcesByOwner.set(sourceCode.ownerUserId, sources);
    ownerNicknames.set(sourceCode.ownerUserId, sourceCode.ownerNickname);
  }
  for (const member of studyGroupMembers) {
    ownerNicknames.set(member.userId, member.nickname);
  }

  const problems = sourceProblems(scheduleSource);
  const problemOrder = new Map(
    problems.map((problem, index) => [
      problem.problemKey,
      index,
    ]),
  );

  for (const [ownerUserId, ownerNickname] of [...ownerNicknames.entries()].sort(
    ([, left], [, right]) => left.localeCompare(right, "ko"),
  )) {
    const ownerSources = sourcesByOwner.get(ownerUserId) ?? [];
    const children = [...ownerSources]
      .sort(
        (left, right) =>
          (problemOrder.get(left.problemKey) ?? Number.MAX_SAFE_INTEGER) -
            (problemOrder.get(right.problemKey) ?? Number.MAX_SAFE_INTEGER) ||
          left.problemTitle.localeCompare(right.problemTitle, "ko"),
      )
      .map((sourceCode) => {
        const id = `source-${sourceCode.sourceCodeId}`;
        const language = sourceCode.language === "JAVA" ? "java" : "python";
        files.push({
          id,
          name: "Solution",
          kind: language === "java" ? "java" : "py",
          language,
          breadcrumbs: ["스터디", ownerNickname, sourceCode.problemTitle],
          content: "",
          sourceCodeId: sourceCode.sourceCodeId,
          ownerUserId: sourceCode.ownerUserId,
          completed: sourceCode.completed,
        });
        return {
          type: "folder" as const,
          id: `problem-${sourceCode.sourceCodeId}`,
          name: sourceCode.problemTitle,
          children: [{ type: "file" as const, id }],
        };
      });

    tree.push({
      type: "folder",
      id: `user-${ownerUserId}`,
      name: ownerNickname,
      children,
    });
  }

  files.push(
    {
      id: "readme",
      name: "README.md",
      kind: "md",
      language: "markdown",
      breadcrumbs: ["스터디", "README.md"],
      content: "",
    },
    {
      id: "schedule",
      name: "일정.md",
      kind: "schedule",
      language: "markdown",
      breadcrumbs: ["스터디", "일정.md"],
      content: scheduleSource,
    },
    {
      id: "members",
      name: "스터디 관리.md",
      kind: "members",
      language: "markdown",
      breadcrumbs: ["스터디", "스터디 관리.md"],
      content: "",
    },
  );

  return {
    files,
    tree: [
      ...tree,
      { type: "file", id: "readme" },
      { type: "file", id: "schedule" },
      { type: "file", id: "members" },
    ],
    initialActiveId: "schedule",
    problems,
  };
}

export function isProblemSource(file: WorkspaceFile) {
  return file.sourceCodeId !== undefined;
}

export function studyGroupHref(studyGroupId: number) {
  return `/study/${studyGroupId}`;
}
