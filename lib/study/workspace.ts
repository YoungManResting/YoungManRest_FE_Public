import type { StudySourceCode } from "@/lib/study/types";

import { parseSchedule } from "./schedule";

/** 스터디에서 지원하는 파일 종류 — Java · Python · Markdown · 일정. */
export type FileKind = "java" | "py" | "md" | "schedule";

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
};

export type TreeNode =
  | { type: "folder"; id: string; name: string; children: TreeNode[] }
  | { type: "file"; id: string };

export type StudyWorkspace = {
  files: WorkspaceFile[];
  tree: TreeNode[];
  initialActiveId: string;
  initialTabIds: string[];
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
  sourceCodes: StudySourceCode[],
): StudyWorkspace {
  const files: WorkspaceFile[] = [];
  const tree: TreeNode[] = [];
  const sourcesByProblem = new Map<string, StudySourceCode[]>();
  for (const sourceCode of sourceCodes) {
    const sources = sourcesByProblem.get(sourceCode.problemKey) ?? [];
    sources.push(sourceCode);
    sourcesByProblem.set(sourceCode.problemKey, sources);
  }

  for (const problem of sourceProblems(scheduleSource)) {
    const children = [...(sourcesByProblem.get(problem.problemKey) ?? [])]
      .sort((left, right) =>
        left.ownerNickname.localeCompare(right.ownerNickname, "ko"),
      )
      .map((sourceCode) => {
        const id = `source-${sourceCode.sourceCodeId}`;
        const language = sourceCode.language === "JAVA" ? "java" : "python";
        files.push({
          id,
          name: sourceCode.ownerNickname,
          kind: language === "java" ? "java" : "py",
          language,
          breadcrumbs: ["스터디", problem.problemTitle, sourceCode.ownerNickname],
          content: sourceCode.content,
          sourceCodeId: sourceCode.sourceCodeId,
          ownerUserId: sourceCode.ownerUserId,
        });
        return { type: "file" as const, id };
      });

    tree.push({
      type: "folder",
      id: problem.problemKey,
      name: problem.problemTitle,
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
  );

  const firstSource = files.find(isProblemSource);
  const initialActiveId = firstSource?.id ?? "schedule";

  return {
    files,
    tree: [
      ...tree,
      { type: "file", id: "readme" },
      { type: "file", id: "schedule" },
    ],
    initialActiveId,
    initialTabIds: [initialActiveId],
  };
}

export function isProblemSource(file: WorkspaceFile) {
  return file.sourceCodeId !== undefined;
}

export function studyGroupHref(studyGroupId: number) {
  return `/study/${studyGroupId}`;
}
