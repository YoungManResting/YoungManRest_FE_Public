"use client";

import { Circle, Diamond, Square, Star, Triangle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useReducer } from "react";

import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro, GameOptionGroup } from "@/components/games/shared/game-intro";
import {
  GamePlayHeader,
  GameQuitButton,
  GameShell,
  GameStageCard,
} from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import {
  createInitialNbackState,
  createNbackResult,
  createNbackShape,
  GAP_MS,
  nbackReducer,
  ROUND_DURATION_MS,
  STIMULUS_MS,
  type NbackLevel,
  type NbackTrial,
  type ShapeKind,
} from "@/lib/games/nback/nback-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";

const SHAPE_ICON: Record<ShapeKind, LucideIcon> = {
  CIRCLE: Circle,
  SQUARE: Square,
  TRIANGLE: Triangle,
  STAR: Star,
  DIAMOND: Diamond,
};

const LEVEL_OPTIONS: ReadonlyArray<{ value: NbackLevel; label: string }> = [
  { value: 1, label: "1개 전" },
  { value: 2, label: "2개 전" },
];

function feedbackText(trial: NbackTrial) {
  if (trial.isTarget) {
    return trial.pressed
      ? `직전 자극 정답 · ${formatReactionTime(trial.reactionTimeMs)}`
      : "직전 자극을 놓쳤어요 · 같은 도형이었습니다";
  }

  return trial.pressed ? "직전 자극 오반응 · 다른 도형이었습니다" : "직전 자극 정답 · 다른 도형";
}

export function NbackGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(nbackReducer, undefined, createInitialNbackState);
  const {
    phase,
    mode,
    level,
    sequence,
    stimulusStartedAt,
    pressedAt,
    lastTrial,
    trials,
    roundEndsAt,
    startedAt,
    finishedAt,
  } = state;

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", shape: createNbackShape([], level), now });
  }, [level]);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  // 자극 하나의 수명(노출 → 공백 → 다음 자극)을 자극이 시작될 때 한 번에 예약한다.
  useEffect(() => {
    if (stimulusStartedAt === null) return;

    const timers = [
      window.setTimeout(() => dispatch({ type: "HIDE_STIMULUS" }), STIMULUS_MS),
      window.setTimeout(() => {
        const now = performance.now();
        dispatch({ type: "ADVANCE", shape: createNbackShape(sequence, level), now });
      }, STIMULUS_MS + GAP_MS),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, [level, sequence, stimulusStartedAt]);

  useEffect(() => {
    if (phase !== "SHOWING" && phase !== "GAP") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      if (event.repeat) return;

      event.preventDefault();
      dispatch({ type: "PRESS", now: performance.now() });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createNbackResult({
      mode,
      level,
      trials,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [finishedAt, level, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              도형이 하나씩 지나갑니다.{" "}
              <strong className="font-semibold text-[#191f28]">{level}개 전 도형과 같을 때만</strong>{" "}
              반응하세요.
            </>
          }
          rules={[
            { text: "전체 순서를 외우지 말고 필요한 개수만큼만 기억을 갱신하세요." },
            { text: "같은 도형이면 버튼 또는 스페이스 키를 누르고, 다르면 아무것도 하지 않습니다." },
            { text: "한 자극을 놓쳤더라도 바로 현재 흐름으로 돌아오는 것이 중요합니다." },
          ]}
          mode={mode}
          onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
          options={
            <GameOptionGroup
              label="기억할 간격"
              options={LEVEL_OPTIONS}
              value={level}
              onChange={(nextLevel) => dispatch({ type: "SELECT_LEVEL", level: nextLevel })}
              description={`현재 도형이 ${level}개 전 도형과 같으면 반응합니다.`}
            />
          }
          onStart={() => dispatch({ type: "START" })}
        />
      </GameShell>
    );
  }

  if (result) {
    return (
      <GameShell>
        <GameResultPanel
          result={result}
          summary={[
            MODE_LABEL[result.mode],
            `${result.detail.level}개 전`,
            formatSeconds(result.durationMs),
          ].join(" · ")}
          metrics={[
            { label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) },
            { label: "최고 연속 정답", value: `${result.bestStreak}개` },
            { label: "놓친 자극", value: `${result.detail.missCount}개` },
            { label: "잘못 누른 자극", value: `${result.detail.falseAlarmCount}개` },
          ]}
          breakdowns={[
            {
              title: "자극 유형별 정확도",
              rows: [
                { label: "같은 도형(반응 필요)", stat: result.detail.byStimulus.target },
                { label: "다른 도형(반응 없음)", stat: result.detail.byStimulus.nonTarget },
              ],
            },
          ]}
          saveStatus={saveStatus}
          localHistory={localHistory}
          isLoggedIn={isLoggedIn}
          onRestart={() => dispatch({ type: "RESET" })}
        />
      </GameShell>
    );
  }

  if (phase === "READY") {
    return (
      <GameShell>
        <GameStageCard
          eyebrow="도형 순서 기억하기"
          title={`${level}개 전 도형과 비교`}
          description="도형이 하나씩 나옵니다. 같은 도형일 때만 반응하세요."
        >
          <GameCountdown onFinish={startRound} />
          <p className="mt-4 text-[13px] text-[#8b95a1]">
            {ROUND_DURATION_MS / 1000}초 동안 자극이 계속 나옵니다
          </p>
        </GameStageCard>
      </GameShell>
    );
  }

  const currentShape = sequence.at(-1);
  if (!currentShape) return null;

  const CurrentIcon = SHAPE_ICON[currentShape];
  const isPractice = mode === "practice";
  const hasPressed = pressedAt !== null;

  return (
    <GameShell>
      <GamePlayHeader
        label={`도형 순서 기억하기 · ${level}개 전`}
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}자극`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 flex h-56 items-center justify-center rounded-3xl border border-[#e5e8eb] bg-white">
        {phase === "SHOWING" ? (
          <CurrentIcon aria-hidden="true" className="size-24 text-[#191f28]" strokeWidth={1.25} />
        ) : (
          <span className="size-24" />
        )}
      </div>

      <button
        type="button"
        onClick={() => dispatch({ type: "PRESS", now: performance.now() })}
        className={`mt-5 h-16 w-full rounded-2xl border text-[16px] font-bold transition-colors ${
          hasPressed
            ? "border-[#3182f6] bg-[#e8f1fe] text-[#1b64da]"
            : "border-[#e5e8eb] bg-white text-[#191f28] hover:border-[#3182f6] hover:bg-[#f7faff]"
        }`}
      >
        {level}개 전과 같아요
        <span className="ml-2 text-[12px] font-medium text-[#8b95a1]">스페이스</span>
      </button>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && lastTrial ? feedbackText(lastTrial) : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
