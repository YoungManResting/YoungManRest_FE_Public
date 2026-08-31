"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GitFork, LoaderCircle, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

import { ApiError } from "@/lib/api-client";
import { createSourceCodeAnalysis, getSourceCodeAnalyses } from "@/lib/study/api";
import type { SourceCodeAnalysis } from "@/lib/study/types";
import type { CodeLanguage } from "@/lib/study/workspace";

export function SourceCodeVisualization({ studyGroupId, sourceCodeId, sourceCode, editable }: {
  studyGroupId: number;
  sourceCodeId: number;
  sourceCode: string;
  language: CodeLanguage;
  fileName: string;
  editable: boolean;
}) {
  const [analysis, setAnalysis] = useState<SourceCodeAnalysis>();
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    void getSourceCodeAnalyses(studyGroupId, sourceCodeId)
      .then(({ analyses }) => {
        if (active) setAnalysis(analyses[0]);
      })
      .catch(() => {
        if (active) setError("저장된 시각화를 불러오지 못했습니다.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [sourceCodeId, studyGroupId]);

  const analyze = async () => {
    if (!editable || !sourceCode.trim()) return;
    setIsAnalyzing(true);
    setError(undefined);
    try {
      setAnalysis(await createSourceCodeAnalysis(studyGroupId, sourceCodeId, sourceCode));
    } catch (caughtError) {
      setError(caughtError instanceof ApiError ? caughtError.message : "코드 시각화를 완료하지 못했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-0 flex-1 items-center justify-center gap-2 text-[12px] text-code-faint"><LoaderCircle className="size-4 animate-spin" /> 시각화를 불러오는 중...</div>;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col font-sans">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-code-border bg-code-panel/40 px-3">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-code-fg"><GitFork className="size-4 text-accent-soft" /> 코드 흐름</div>
        {editable && (
          <button type="button" aria-label={analysis ? "다시 시각화" : "시각화 만들기"} title={analysis ? "다시 시각화" : "시각화 만들기"} onClick={() => void analyze()} disabled={isAnalyzing || !sourceCode.trim()} className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-white transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50">
            {isAnalyzing ? <LoaderCircle className="size-3.5 animate-spin" /> : <Play className="size-3.5 fill-current" />}
          </button>
        )}
      </div>
      {error && <p className="shrink-0 border-b border-code-border px-3 py-2 text-[11px] text-red-400">{error}</p>}
      {analysis ? <MermaidDiagram chart={analysis.mermaidCode} /> : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent-soft">{isAnalyzing ? <LoaderCircle className="size-5 animate-spin" /> : <GitFork className="size-5" />}</div>
          <h2 className="text-[14px] font-semibold text-code-fg">{isAnalyzing ? "소스코드 흐름을 분석하고 있습니다" : "아직 생성된 코드 흐름이 없습니다"}</h2>
          <p className="mt-2 max-w-[300px] text-[11px] leading-5 text-code-faint">현재 소스코드를 Mermaid 다이어그램으로 시각화합니다.</p>
        </div>
      )}
    </div>
  );
}

function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replaceAll(":", "");
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    let active = true;
    void import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        themeVariables: { darkMode: true, background: "#121314", primaryColor: "#202a30", primaryTextColor: "#d6d6d6", primaryBorderColor: "#3994bc", lineColor: "#65747c", secondaryColor: "#202122", tertiaryColor: "#191a1b", fontFamily: "Pretendard, sans-serif" },
        flowchart: { curve: "basis", htmlLabels: true },
      });
      try {
        const { svg, bindFunctions } = await mermaid.render(`mermaid-${id}`, normalizeMermaid(chart));
        if (!active || !hostRef.current) return;
        hostRef.current.innerHTML = svg;
        bindFunctions?.(hostRef.current);
        const svgElement = hostRef.current.querySelector("svg");
        if (svgElement) {
          svgElement.removeAttribute("width");
          svgElement.removeAttribute("height");
          svgElement.setAttribute("preserveAspectRatio", "xMidYMid meet");
          svgElement.style.width = "100%";
          svgElement.style.height = "100%";
          svgElement.style.maxWidth = "none";
          svgElement.style.maxHeight = "none";
        }
        setError(false);
        setScale(1);
      } catch {
        if (active) setError(true);
      }
    });
    return () => { active = false; };
  }, [chart, id]);

  return (
    <div className="min-h-0 flex-1 p-3">
    <div className="relative size-full min-h-0 overflow-hidden rounded-xl border border-code-border bg-[#151719]">
      {!error && (
        <div className="absolute right-2 top-2 z-10 flex items-center rounded-lg border border-code-border bg-code-panel/95 p-1 shadow-lg backdrop-blur">
          <ZoomButton label="축소" disabled={scale <= 0.5} onClick={() => setScale((value) => Math.max(0.5, value - 0.25))}><ZoomOut className="size-3.5" /></ZoomButton>
          <button type="button" aria-label="확대 비율 초기화" title="100%로 초기화" onClick={() => setScale(1)} className="mx-0.5 min-w-10 rounded px-1.5 py-1 text-[9px] font-semibold text-code-dim transition hover:bg-code-raised hover:text-code-fg">{Math.round(scale * 100)}%</button>
          <ZoomButton label="확대" disabled={scale >= 2} onClick={() => setScale((value) => Math.min(2, value + 0.25))}><ZoomIn className="size-3.5" /></ZoomButton>
          <ZoomButton label="초기화" disabled={scale === 1} onClick={() => setScale(1)}><RotateCcw className="size-3.5" /></ZoomButton>
        </div>
      )}
      <div className="thin-scroll h-full min-h-0 overflow-auto p-4 pt-12">
        {error ? (
          <p className="text-[11px] text-red-400">다이어그램을 렌더링하지 못했습니다.</p>
        ) : (
          <div style={{ width: `${scale * 100}%`, height: `${scale * 100}%` }} className="mx-auto flex min-h-full min-w-full items-center justify-center transition-[width,height] duration-150">
            <div ref={hostRef} className="mermaid-canvas size-full" />
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

function ZoomButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="flex size-7 items-center justify-center rounded text-code-dim transition hover:bg-code-raised hover:text-code-fg disabled:cursor-not-allowed disabled:opacity-30">{children}</button>;
}

function normalizeMermaid(value: string) {
  return value.replace(/\bend\b/g, "endNode").replaceAll("$", "").replace(/\\[()[\]]/g, "").replace(/\\(?:cdot|times)\b/g, "*").replace(/\\(?:leq|le)\b/g, "<=").replace(/\\(?:geq|ge)\b/g, ">=").replace(/\\(?:text|mathrm|mathbf|mathit|mathcal)\{([^{}]*)\}/g, "$1").replace(/\\([A-Za-z]+)/g, "$1");
}
