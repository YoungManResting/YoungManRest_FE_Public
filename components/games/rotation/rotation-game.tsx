"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";

import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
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
  createInitialRotationState,
  createRotationQuestion,
  createRotationResult,
  getCorrectAnswer,
  GRID_SIZE,
  ROUND_DURATION_MS,
  rotationReducer,
  type RotationAnswer,
  type Shape,
} from "@/lib/games/rotation/rotation-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 700, real: 180 };

const ANSWER_OPTIONS: ReadonlyArray<{ value: RotationAnswer; label: string; hint: string }> = [
  { value: "ROTATED", label: "돌린 도형", hint: "회전만 했어요" },
  { value: "MIRRORED", label: "뒤집힌 도형", hint: "좌우가 반전됐어요" },
];

const CELL_INDEXES = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index);

function ShapeGrid({ shape, label }: { shape: Shape; label: string }) {
  const filled = new Set(shape.map(([row, column]) => row * GRID_SIZE + column));

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-[13px] font-medium text-[#8b95a1]">{label}</p>
      <div
        aria-hidden="true"
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
      >
        {CELL_INDEXES.map((index) => (
          <span
            key={index}
            className={`size-8 rounded-[7px] max-[420px]:size-7 ${
              filled.has(index) ? "bg-[#333d4b]" : "bg-[#f2f4f6]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function RotationGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(rotationReducer, undefined, createInitialRotationState);
  const { phase, mode, question, lastTrial, trials, roundEndsAt, startedAt, finishedAt } = state;

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createRotationQuestion(now), now });
  }, []);

  const finishRound = useCallback(
    () => dispatch({ type: "FINISH", now: performance.now() }),
    [],
  );
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      dispatch({ type: "NEXT_QUESTION", question: createRotationQuestion(now), now });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createRotationResult({
      mode,
      trials,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [finishedAt, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              오른쪽 도형이 왼쪽 도형을{" "}
              <strong className="font-semibold text-[#191f28]">돌린 것</strong>인지{" "}
              <strong className="font-semibold text-[#191f28]">뒤집은 것</strong>인지 고르세요.
            </>
          }
          rules={[
            { badge: "돌린 도형", text: "각도만 달라졌고 모양은 그대로입니다." },
            { badge: "뒤집힌 도형", text: "거울에 비친 것처럼 좌우 관계가 바뀌었습니다." },
            { text: "모서리나 돌출부 한 곳을 기준점으로 잡고 따라가면 판단이 빨라집니다." },
          ]}
          mode={mode}
          onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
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
          summary={[MODE_LABEL[result.mode], formatSeconds(result.durationMs)].join(" · ")}
          metrics={[
            { label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) },
            { label: "최고 연속 정답", value: `${result.bestStreak}개` },
          ]}
          breakdowns={[
            {
              title: "유형별 정확도",
              rows: [
                { label: "돌린 도형", stat: result.detail.byAnswerType.rotated },
                { label: "뒤집힌 도형", stat: result.detail.byAnswerType.mirrored },
              ],
            },
            {
              title: "회전 각도별 정확도",
              rows: result.detail.byAngle.map(({ angle, ...stat }) => ({
                label: `${angle}도`,
                stat,
              })),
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
          eyebrow="도형 회전하기"
          title="회전인가, 반전인가"
          description="두 도형을 비교해 돌린 것인지 뒤집은 것인지 고릅니다."
        >
          <GameCountdown onFinish={startRound} />
          <p className="mt-4 text-[13px] text-[#8b95a1]">
            {ROUND_DURATION_MS / 1000}초 동안 문항이 계속 나옵니다
          </p>
        </GameStageCard>
      </GameShell>
    );
  }

  if (!question) return null;

  const isPractice = mode === "practice";
  const correctAnswer = getCorrectAnswer(question);

  return (
    <GameShell>
      <GamePlayHeader
        label="도형 회전하기"
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 flex items-center justify-center gap-6 rounded-3xl border border-[#e5e8eb] bg-white px-6 py-8 max-[420px]:gap-4">
        <ShapeGrid shape={question.baseShape} label="기준 도형" />
        <span aria-hidden="true" className="text-[20px] font-bold text-[#d1d6db]">
          ?
        </span>
        <ShapeGrid shape={question.targetShape} label="비교할 도형" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {ANSWER_OPTIONS.map(({ value, label, hint }) => {
          const isSelected = lastTrial?.answer === value;
          const isAnswerHint = phase === "FEEDBACK" && isPractice && value === correctAnswer;
          const stateClass =
            phase !== "FEEDBACK"
              ? "border-[#e5e8eb] text-[#191f28] hover:border-[#3182f6] hover:bg-[#f7faff] active:scale-[0.98]"
              : isSelected
                ? isPractice
                  ? lastTrial?.isCorrect
                    ? "border-[#00b26a] bg-[#f0fbf5] text-[#00b26a]"
                    : "border-[#f04452] bg-[#fff5f5] text-[#f04452]"
                  : "border-[#3182f6] bg-[#f7faff] text-[#3182f6]"
                : isAnswerHint
                  ? "border-dashed border-[#00b26a] text-[#00b26a]"
                  : "border-[#f2f4f6] text-[#b0b8c1]";

          return (
            <button
              key={value}
              type="button"
              disabled={phase !== "ANSWERING"}
              onClick={() =>
                dispatch({ type: "ANSWER", answer: value, now: performance.now() })
              }
              className={`flex h-24 flex-col items-center justify-center gap-1 rounded-2xl border bg-white transition-all ${stateClass}`}
            >
              <span className="text-[16px] font-bold">{label}</span>
              <span className="text-[12px] font-medium text-[#8b95a1]">{hint}</span>
            </button>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && lastTrial
          ? lastTrial.isCorrect
            ? `정답 · ${formatReactionTime(lastTrial.reactionTimeMs)}`
            : `오답 · ${lastTrial.isMirrored ? "뒤집힌 도형" : "돌린 도형"}이었어요`
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
