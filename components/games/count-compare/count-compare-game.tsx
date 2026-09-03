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
  countCompareReducer,
  createCountQuestion,
  createCountResult,
  createInitialCountState,
  ROUND_DURATION_MS,
  type Dot,
  type Side,
} from "@/lib/games/count-compare/count-compare-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 620, real: 160 };

const SIDE_LABEL: Record<Side, string> = { LEFT: "왼쪽", RIGHT: "오른쪽" };
const KEY_TO_SIDE: Record<string, Side | undefined> = {
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
  "1": "LEFT",
  "2": "RIGHT",
};

function DotField({ dots }: { dots: readonly Dot[] }) {
  return (
    <div aria-hidden="true" className="relative h-44 w-full max-[420px]:h-36">
      {dots.map(({ id, x, y, size }) => (
        <span
          key={id}
          className="absolute rounded-full bg-[#3182f6]"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${size}px`,
            height: `${size}px`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </div>
  );
}

export function CountCompareGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(countCompareReducer, undefined, createInitialCountState);
  const { phase, mode, question, lastTrial, trials, roundEndsAt, startedAt, finishedAt } = state;

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createCountQuestion(now), now });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      dispatch({ type: "NEXT_QUESTION", question: createCountQuestion(now), now });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  useEffect(() => {
    if (phase !== "ANSWERING") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const side = KEY_TO_SIDE[event.key];
      if (!side || event.repeat) return;

      event.preventDefault();
      dispatch({ type: "ANSWER", side, now: performance.now() });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createCountResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) });
  }, [finishedAt, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              두 영역 중 점이{" "}
              <strong className="font-semibold text-[#191f28]">더 많은 쪽</strong>을 빠르게
              고르세요.
            </>
          }
          rules={[
            { text: "하나씩 세지 말고 전체 밀도와 분포를 한눈에 비교하세요." },
            { text: "수량이 비슷할 때는 한 구역만 보지 않고 화면 중앙에서 양쪽을 함께 봅니다." },
            { text: "마우스 클릭 또는 ← → 키로 답할 수 있습니다." },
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
              title: "수량 차이별 정확도",
              rows: [
                { label: "차이가 큰 문항", stat: result.detail.byDifficulty.easy },
                { label: "차이가 작은 문항", stat: result.detail.byDifficulty.hard },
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
          eyebrow="개수 비교"
          title="더 많은 쪽 고르기"
          description="두 영역의 점 개수를 비교해 많은 쪽을 고릅니다."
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
  const sides: ReadonlyArray<{ side: Side; dots: readonly Dot[] }> = [
    { side: "LEFT", dots: question.left },
    { side: "RIGHT", dots: question.right },
  ];

  return (
    <GameShell>
      <GamePlayHeader
        label="개수 비교"
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 grid grid-cols-2 gap-3">
        {sides.map(({ side, dots }) => {
          const isSelected = lastTrial?.selected === side;
          const isAnswer = phase === "FEEDBACK" && isPractice && question.answer === side;
          const stateClass =
            phase !== "FEEDBACK"
              ? "border-[#e5e8eb] hover:border-[#3182f6] hover:bg-[#f7faff]"
              : isAnswer
                ? "border-[#00b26a] bg-[#f0fbf5]"
                : isSelected
                  ? isPractice
                    ? "border-[#f04452] bg-[#fff5f5]"
                    : "border-[#3182f6] bg-[#f7faff]"
                  : "border-[#f2f4f6]";

          return (
            <button
              key={side}
              type="button"
              disabled={phase !== "ANSWERING"}
              onClick={() => dispatch({ type: "ANSWER", side, now: performance.now() })}
              aria-label={`${SIDE_LABEL[side]} 영역 선택`}
              className={`rounded-3xl border bg-white p-3 transition-colors ${stateClass}`}
            >
              <DotField dots={dots} />
              <span className="mt-1 block text-[13px] font-semibold text-[#8b95a1]">
                {isPractice && phase === "FEEDBACK" ? `${dots.length}개` : SIDE_LABEL[side]}
              </span>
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
            : `오답 · ${SIDE_LABEL[lastTrial.answer]}이 더 많았어요`
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
