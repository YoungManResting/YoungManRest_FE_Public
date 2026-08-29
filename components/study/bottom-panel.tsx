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
      className="flex min-h-24 min-w-0 flex-col overflow-hidden rounded bg-code-panel"
    >
      <div className="flex min-h-8 shrink-0 items-center gap-2 bg-code-panel px-3 text-[16px] font-medium text-code-dim">
        {heading}
      </div>
      <div className="flex min-h-0 flex-1">{children}</div>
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
    <section
      aria-label="터미널"
      className="mt-2 flex h-52 shrink-0 flex-col overflow-hidden rounded-md border border-code-border bg-code-panel sm:h-56"
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto p-2 sm:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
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
            className="thin-scroll min-h-20 flex-1 resize-none border-0 bg-code-panel px-3 py-2 font-mono text-[14px] leading-[1.6] text-code-fg outline-none placeholder:text-code-line disabled:opacity-60"
          />
        </PanelSection>

        <div
          aria-hidden="true"
          className="hidden bg-code-border sm:block"
        />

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
          <pre className="thin-scroll min-h-20 flex-1 overflow-auto whitespace-pre-wrap break-words bg-code-panel px-3 py-2 font-mono text-[14px] leading-[1.6] text-code-fg">
            {isRunning
              ? "코드를 실행하고 있습니다."
              : result
                ? output || "출력 없음"
                : ""}
          </pre>
        </PanelSection>
      </div>
    </section>
  );
}
