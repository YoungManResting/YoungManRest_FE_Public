"use client";

import type { CodeExecutionResult } from "@/lib/api";

const statusLabels: Record<CodeExecutionResult["status"], string> = {
  SUCCESS: "실행 완료",
  COMPILE_ERROR: "컴파일 오류",
  RUNTIME_ERROR: "실행 오류",
  TIME_LIMIT_EXCEEDED: "시간 제한 초과",
  MEMORY_LIMIT_EXCEEDED: "메모리 제한 초과",
  OUTPUT_LIMIT_EXCEEDED: "출력 제한 초과",
  SYSTEM_ERROR: "실행 실패",
};

export function BottomPanel({
  open,
  standardInput,
  result,
  error,
  isRunning,
  onOpenChange,
  onStandardInputChange,
}: {
  open: boolean;
  standardInput: string;
  result: CodeExecutionResult | null;
  error: string | null;
  isRunning: boolean;
  onOpenChange: (open: boolean) => void;
  onStandardInputChange: (value: string) => void;
}) {
  const output = result
    ? [result.stdout, result.stderr].filter(Boolean).join("\n")
    : "";

  return (
    <div
      className={`flex shrink-0 flex-col border-t border-code-border bg-code-bg ${
        open ? "h-52 sm:h-56" : "h-8"
      }`}
    >
      <div className="flex h-8 shrink-0 items-center gap-4 px-4 text-[11px] uppercase tracking-[0.1em]">
        <button
          type="button"
          aria-pressed={open}
          onClick={() => onOpenChange(true)}
          className={`pb-1.5 pt-2 transition-colors ${
            open
              ? "border-b border-code-fg text-code-fg"
              : "text-code-faint hover:text-code-dim"
          }`}
        >
          실행 결과
        </button>

        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          className="ml-auto px-1 text-[13px] leading-none text-code-faint transition-colors hover:text-code-fg"
        >
          <span aria-hidden="true">{open ? "⌄" : "⌃"}</span>
          <span className="sr-only">패널 {open ? "접기" : "펼치기"}</span>
        </button>
      </div>

      {open && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto px-4 pb-3 sm:grid-cols-[minmax(12rem,0.38fr)_minmax(0,1fr)]">
          <label className="flex min-h-24 flex-col gap-1.5">
            <span className="text-[11px] font-medium text-code-dim">
              표준 입력
            </span>
            <textarea
              value={standardInput}
              onChange={(event) => onStandardInputChange(event.target.value)}
              disabled={isRunning}
              spellCheck={false}
              placeholder="프로그램에 전달할 입력값을 작성하세요."
              className="thin-scroll min-h-20 flex-1 resize-none rounded border border-code-border bg-code-panel px-2.5 py-2 font-mono text-xs leading-5 text-code-fg outline-none placeholder:text-code-line focus:border-accent disabled:opacity-60"
            />
          </label>

          <section aria-live="polite" className="flex min-h-24 min-w-0 flex-col">
            <div className="mb-1.5 flex min-h-4 items-center gap-2 text-[11px] text-code-dim">
              {isRunning ? (
                <span>실행 중...</span>
              ) : result ? (
                <>
                  <span>{statusLabels[result.status]}</span>
                  {result.durationMs !== null && (
                    <span>{result.durationMs}ms</span>
                  )}
                  {result.exitCode !== null && (
                    <span>종료 코드 {result.exitCode}</span>
                  )}
                  {result.outputTruncated && <span>출력 일부 생략됨</span>}
                </>
              ) : error ? (
                <span className="text-red-400">{error}</span>
              ) : (
                <span>코드를 실행하면 결과가 여기에 표시됩니다.</span>
              )}
            </div>

            {(result || isRunning) && (
              <pre className="thin-scroll min-h-20 flex-1 overflow-auto whitespace-pre-wrap break-words rounded border border-code-border bg-code-panel px-2.5 py-2 font-mono text-xs leading-5 text-code-fg">
                {isRunning ? "코드를 실행하고 있습니다." : output || "출력 없음"}
              </pre>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
