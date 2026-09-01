"use server";

import {
  createSourceCodeAnalysis,
  getSourceCodeAnalysisUsage,
  StudyGroupApiError,
} from "@/lib/study/server-api";

import type { SourceCodeAnalysis, SourceCodeAnalysisUsage } from "./types";

type CreateSourceCodeAnalysisResult =
  | {
      analysis: SourceCodeAnalysis;
      usage: SourceCodeAnalysisUsage;
      ok: true;
    }
  | {
      message: string;
      ok: false;
    };

export async function createSourceCodeAnalysisAction(
  studyGroupId: number,
  sourceCodeId: number,
  sourceCode: string,
): Promise<CreateSourceCodeAnalysisResult> {
  try {
    const analysis = await createSourceCodeAnalysis(
      studyGroupId,
      sourceCodeId,
      sourceCode,
    );
    const usage = await getSourceCodeAnalysisUsage(studyGroupId);

    return { analysis, usage, ok: true };
  } catch (error) {
    return {
      message:
        error instanceof StudyGroupApiError
          ? error.message
          : "코드 시각화를 완료하지 못했습니다.",
      ok: false,
    };
  }
}
