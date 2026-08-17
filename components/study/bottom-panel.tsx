"use client";

import type { ReactNode } from "react";

import type { CodeExecutionResult } from "@/lib/study/types";

function PanelSection({
  heading,
  children,
  live = false,
}: {
  heading: ReactNode;
  children: ReactNode;
  live?: boolean;
}) {
  return (
    <section
      aria-live={live ? "polite" : undefined}
      className="flex min-h-24 min-w-0 flex-col gap-1.5"
    >
      <div className="flex min-h-4 items-center gap-2 text-[11px] font-medium text-code-dim">
        {heading}
      </div>
      {children}
    </section>
  );
}

export function BottomPanel({
  standardInput,
  result,
  error,
  isRunning,
  onStandardInputChange,
}: {
  standardInput: string;
  result: CodeExecutionResult | null;
  error: string | null;
  isRunning: boolean;
  onStandardInputChange: (value: string) => void;
}) {
  const output = result
    ? [result.stdout, result.stderr].filter(Boolean).join("\n")
    : "";

  return (
    <div className="flex h-52 shrink-0 flex-col border-t border-code-border bg-code-bg sm:h-56">
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <PanelSection
          heading={<label htmlFor="standard-input">표준 입력</label>}
        >
          <textarea
            id="standard-input"
            value={standardInput}
            onChange={(event) => onStandardInputChange(event.target.value)}
            disabled={isRunning}
            spellCheck={false}
            placeholder="프로그램에 전달할 입력값을 작성하세요."
            className="thin-scroll min-h-20 flex-1 resize-none rounded border border-code-border bg-code-panel px-2.5 py-2 font-mono text-xs leading-5 text-code-fg outline-none placeholder:text-code-line focus:border-accent disabled:opacity-60"
          />
        </PanelSection>

        <PanelSection
          live
          heading={
            <>
              <span>실행 결과</span>
              {!isRunning &&
                (result ? (
                  <>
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
                ) : null)}
            </>
          }
        >
          <pre className="thin-scroll min-h-20 flex-1 overflow-auto whitespace-pre-wrap break-words rounded border border-code-border bg-code-panel px-2.5 py-2 font-mono text-xs leading-5 text-code-fg">
            {isRunning
              ? "코드를 실행하고 있습니다."
              : result
                ? output || "출력 없음"
                : ""}
          </pre>
        </PanelSection>
      </div>
    </div>
  );
}
