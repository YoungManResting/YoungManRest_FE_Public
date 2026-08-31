"use client";

import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

import type { CodeExecutionResult } from "@/lib/study/types";
import { utf8ByteLength } from "@/lib/study/code-execution";

const TERMINAL_PANEL_LAYOUT = {
  input: 70,
  output: 30,
};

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
      className="flex size-full min-h-0 min-w-0 flex-col overflow-hidden rounded-md border border-code-border bg-code-panel"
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
  const standardInputBytes = utf8ByteLength(standardInput);

  return (
    <section
      aria-label="터미널"
      className="flex size-full min-h-0 flex-col"
    >
      <Group
        id="study-terminal-layout"
        className="min-h-0 flex-1"
        defaultLayout={TERMINAL_PANEL_LAYOUT}
        orientation="horizontal"
      >
        <Panel id="input" minSize={160} className="min-w-0">
          <PanelSection
            heading={
              <>
                <label htmlFor="standard-input">표준 입력</label>
                <span className="ml-auto text-[11px]">
                  {standardInputBytes.toLocaleString()} / 262,144 bytes
                </span>
              </>
            }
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
        </Panel>

        <Separator className="relative w-2 shrink-0 cursor-col-resize before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-transparent hover:before:bg-accent-soft focus-visible:before:bg-accent-soft active:before:bg-accent-soft" />

        <Panel id="output" minSize={160} className="min-w-0">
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
        </Panel>
      </Group>
    </section>
  );
}
