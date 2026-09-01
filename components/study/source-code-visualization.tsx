"use client";

import { type PointerEvent as ReactPointerEvent, useEffect, useId, useRef, useState } from "react";
import { GitFork, LoaderCircle, Play } from "lucide-react";

import { ApiError } from "@/lib/api-client";
import { createSourceCodeAnalysis, getSourceCodeAnalyses, getSourceCodeAnalysisUsage } from "@/lib/study/api";
import type { SourceCodeAnalysis, SourceCodeAnalysisUsage } from "@/lib/study/types";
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
  const [usage, setUsage] = useState<SourceCodeAnalysisUsage>();
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    void Promise.all([getSourceCodeAnalyses(studyGroupId, sourceCodeId), getSourceCodeAnalysisUsage(studyGroupId)])
      .then(([{ analyses }, analysisUsage]) => {
        if (active) {
          setAnalysis(analyses[0]);
          setUsage(analysisUsage);
        }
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
      setUsage(await getSourceCodeAnalysisUsage(studyGroupId));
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
        <div className="flex flex-col gap-0.5 text-[12px] font-semibold text-code-fg">
          <span>코드 흐름</span>
          {usage && <UsageIndicator remaining={usage.remaining} limit={usage.limit} />}
        </div>
        {editable && (
          <button type="button" aria-label={analysis ? "다시 시각화" : "시각화 만들기"} title={analysis ? "다시 시각화" : "시각화 만들기"} onClick={() => void analyze()} disabled={isAnalyzing || !sourceCode.trim() || usage?.remaining === 0} className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-white transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50">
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

function UsageIndicator({ remaining, limit }: SourceCodeAnalysisUsage) {
  const percentage = limit > 0 ? Math.max(0, Math.min(100, (remaining / limit) * 100)) : 0;

  return (
    <span aria-label={`오늘 남은 코드 시각화 사용량 ${remaining}/${limit}`} title={`오늘 남은 사용량 ${remaining}/${limit}`} className="inline-flex items-center gap-1.5 !text-[14px] font-medium text-code-faint">
      <span>사용량</span>
      <span className="h-1.5 w-10 overflow-hidden rounded-full bg-code-raised">
        <span className="block h-full rounded-full bg-accent transition-[width]" style={{ width: `${percentage}%` }} />
      </span>
      <span>{remaining}/{limit}</span>
    </span>
  );
}

function MermaidDiagram({ chart }: { chart: string }) {
  const id = useId().replaceAll(":", "");
  const hostRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; clientX: number; clientY: number; offsetX: number; offsetY: number } | null>(null);
  const [error, setError] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const startPanning = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.target instanceof Element && event.target.closest("button")) return;
    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsPanning(true);
  };

  const pan = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setOffset({
      x: drag.offsetX + event.clientX - drag.clientX,
      y: drag.offsetY + event.clientY - drag.clientY,
    });
  };

  const stopPanning = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsPanning(false);
  };

  const zoomWithWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    setScale((value) => Math.max(0.1, Math.min(3, value + (event.deltaY < 0 ? 0.25 : -0.25))));
  };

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
        setOffset({ x: 0, y: 0 });
      } catch {
        if (active) setError(true);
      }
    });
    return () => { active = false; };
  }, [chart, id]);

  return (
    <div className="min-h-0 flex-1">
    <div className="relative size-full min-h-0 overflow-hidden rounded-xl">
      <div
        onPointerDown={startPanning}
        onPointerMove={pan}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
        onWheel={zoomWithWheel}
        className={`h-full min-h-0 overflow-hidden p-4 pt-12 select-none touch-none ${isPanning ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {error ? (
          <p className="text-[11px] text-red-400">다이어그램을 렌더링하지 못했습니다.</p>
        ) : (
          <div style={{ width: `${scale * 100}%`, height: `${scale * 100}%`, transform: `translate(${offset.x}px, ${offset.y}px)` }} className={`mx-auto flex min-h-full min-w-full items-center justify-center transition-[width,height] ${isPanning ? "" : "transition-transform duration-150"}`}>
            <div ref={hostRef} className="mermaid-canvas size-full" />
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

function normalizeMermaid(value: string) {
  return value.replace(/\bend\b/g, "endNode").replaceAll("$", "").replace(/\\[()[\]]/g, "").replace(/\\(?:cdot|times)\b/g, "*").replace(/\\(?:leq|le)\b/g, "<=").replace(/\\(?:geq|ge)\b/g, ">=").replace(/\\(?:text|mathrm|mathbf|mathit|mathcal)\{([^{}]*)\}/g, "$1").replace(/\\([A-Za-z]+)/g, "$1");
}
