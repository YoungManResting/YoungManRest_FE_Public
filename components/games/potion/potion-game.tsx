"use client";

import { FlaskConical } from "lucide-react";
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
  createInitialPotionState,
  createPotionQuestion,
  createPotionResult,
  createPotionSetup,
  potionReducer,
  ROUND_DURATION_MS,
} from "@/lib/games/potion/potion-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 1_000, real: 700 };

const INGREDIENTS: ReadonlyArray<{ name: string; color: string }> = [
  { name: "붉은 이끼", color: "#f04452" },
  { name: "푸른 꽃잎", color: "#3182f6" },
  { name: "노란 뿌리", color: "#f5a623" },
  { name: "보라 열매", color: "#8b5cf6" },
];

export function PotionGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(potionReducer, undefined, createInitialPotionState);
  const { phase, mode, setup, question, lastTrial, trials, roundEndsAt, startedAt, finishedAt } =
    state;

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({
      type: "START_ROUND",
      setup: createPotionSetup(),
      question: createPotionQuestion(now),
      now,
    });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      dispatch({ type: "NEXT_QUESTION", question: createPotionQuestion(now), now });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || !setup || startedAt === null || finishedAt === null) return null;

    return createPotionResult({
      mode,
      setup,
      trials,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [finishedAt, mode, phase, setup, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              재료마다 숨은 성공 확률이 다릅니다. 결과를 보고{" "}
              <strong className="font-semibold text-[#191f28]">더 좋은 재료</strong>를 찾아가세요.
            </>
          }
          rules={[
            { text: "두 재료 중 하나를 골라 마법약을 만들고, 성공 여부를 확인합니다." },
            { text: "한 번의 결과로 단정하지 말고 반복되는 결과로 가설을 수정하세요." },
            { text: "확률이 더 높은 재료를 고르면 실패해도 좋은 선택으로 기록됩니다." },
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
          scoreLabel="더 좋은 재료 선택률"
          metrics={[
            { label: "완성한 마법약", value: `${result.detail.successCount}개` },
            { label: "평균 선택 시간", value: formatReactionTime(result.averageReactionTimeMs) },
          ]}
          breakdowns={[
            {
              title: "학습 추세",
              rows: [
                { label: "전반부", stat: result.detail.byHalf.first },
                { label: "후반부", stat: result.detail.byHalf.second },
              ],
            },
          ]}
          note={
            <div className="rounded-3xl border border-[#e5e8eb] bg-white p-6">
              <h2 className="text-[15px] font-bold text-[#191f28]">재료의 실제 성공 확률</h2>
              <ul className="mt-4 space-y-3">
                {INGREDIENTS.map(({ name, color }, index) => (
                  <li key={name} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm font-medium text-[#4e5968]">
                      <span
                        aria-hidden="true"
                        className="size-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {name}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-[#191f28]">
                      {Math.round(result.detail.successRates[index] * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          }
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
          eyebrow="마법약 만들기"
          title="더 좋은 재료 찾기"
          description="두 재료 중 성공 확률이 높은 쪽을 결과로부터 학습합니다."
        >
          <GameCountdown onFinish={startRound} />
          <p className="mt-4 text-[13px] text-[#8b95a1]">
            {ROUND_DURATION_MS / 1000}초 동안 시행이 계속됩니다
          </p>
        </GameStageCard>
      </GameShell>
    );
  }

  if (!question) return null;

  const isPractice = mode === "practice";

  return (
    <GameShell>
      <GamePlayHeader
        label="마법약 만들기"
        counter={`${trials.length}번째 시행`}
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white px-6 py-8 text-center">
        <div className="flex h-16 items-center justify-center">
          {phase === "FEEDBACK" && lastTrial ? (
            <p
              aria-live="polite"
              className={`text-[20px] font-bold ${
                lastTrial.succeeded ? "text-[#00b26a]" : "text-[#8b95a1]"
              }`}
            >
              {lastTrial.succeeded ? "마법약 완성!" : "실패했어요"}
            </p>
          ) : (
            <FlaskConical aria-hidden="true" className="size-12 text-[#b0b8c1]" strokeWidth={1.5} />
          )}
        </div>
        <p className="mt-2 text-[15px] font-semibold text-[#333d4b]">
          어떤 재료를 넣을까요?
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {question.pair.map((ingredient) => {
            const { name, color } = INGREDIENTS[ingredient];
            const isSelected = lastTrial?.selected === ingredient;
            const stateClass =
              phase === "ANSWERING"
                ? "border-[#e5e8eb] hover:border-[#3182f6] hover:bg-[#f7faff] active:scale-[0.98]"
                : isSelected
                  ? "border-[#3182f6] bg-[#f7faff]"
                  : "border-[#f2f4f6] opacity-60";

            return (
              <button
                key={ingredient}
                type="button"
                disabled={phase !== "ANSWERING"}
                onClick={() =>
                  dispatch({
                    type: "ANSWER",
                    ingredient,
                    roll: Math.random(),
                    now: performance.now(),
                  })
                }
                className={`flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border bg-white transition-all ${stateClass}`}
              >
                <span
                  aria-hidden="true"
                  className="size-8 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[15px] font-semibold text-[#191f28]">{name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold text-[#4e5968]"
      >
        {isPractice && lastTrial
          ? lastTrial.isCorrect
            ? "확률이 더 높은 재료였어요"
            : "다른 재료의 확률이 더 높았어요"
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
