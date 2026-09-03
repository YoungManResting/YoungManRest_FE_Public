"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Cat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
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
  catChaseReducer,
  createCatQuestion,
  createCatResult,
  createInitialCatState,
  GRID_SIZE,
  MOVE_STEP_MS,
  ROUND_DURATION_MS,
  START_REVEAL_MS,
  type Direction,
} from "@/lib/games/cat-chase/cat-chase-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 800, real: 260 };

const DIRECTION_ICON: Record<Direction, LucideIcon> = {
  UP: ArrowUp,
  DOWN: ArrowDown,
  LEFT: ArrowLeft,
  RIGHT: ArrowRight,
};

const DIRECTION_LABEL: Record<Direction, string> = {
  UP: "위",
  DOWN: "아래",
  LEFT: "왼쪽",
  RIGHT: "오른쪽",
};

const CELL_INDEXES = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => index);

export function CatChaseGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(catChaseReducer, undefined, createInitialCatState);
  const { phase, mode, question, moveStep, lastTrial, trials, roundEndsAt, startedAt, finishedAt } =
    state;

  const startRound = useCallback(() => {
    dispatch({ type: "START_ROUND", question: createCatQuestion(), now: performance.now() });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  // 시작 위치 노출 → 화살표 순차 노출 → 답변 순서로 진행한다.
  useEffect(() => {
    if (phase !== "SHOW_START") return;

    const timer = window.setTimeout(() => dispatch({ type: "SHOW_MOVES" }), START_REVEAL_MS);

    return () => window.clearTimeout(timer);
  }, [phase, question?.id]);

  useEffect(() => {
    if (phase !== "SHOW_MOVES") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "ADVANCE_MOVE", now: performance.now() }),
      MOVE_STEP_MS,
    );

    return () => window.clearTimeout(timer);
  }, [moveStep, phase]);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "NEXT_QUESTION", question: createCatQuestion() }),
      FEEDBACK_MS[mode],
    );

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createCatResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) });
  }, [finishedAt, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              고양이의 처음 위치를 기억하고 화살표대로 옮긴{" "}
              <strong className="font-semibold text-[#191f28]">마지막 칸</strong>을 짚으세요.
            </>
          }
          rules={[
            { text: "고양이 위치가 1초 동안 보이고, 이어서 이동 방향이 하나씩 나옵니다." },
            { text: "칸을 하나씩 외우기보다 이동 경로를 하나의 모양으로 묶어 기억하세요." },
            { text: "화살표가 끝나면 고양이가 있을 칸을 클릭합니다." },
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
              title: "이동 수별 정확도",
              rows: result.detail.byMoveCount.map(({ moveCount, ...stat }) => ({
                label: `${moveCount}번 이동`,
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
          eyebrow="고양이 술래잡기"
          title="고양이의 마지막 위치"
          description="처음 위치를 기억하고 화살표대로 이동한 칸을 찾습니다."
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
  const currentDirection = phase === "SHOW_MOVES" ? question.moves[moveStep] : null;
  const CurrentArrow = currentDirection ? DIRECTION_ICON[currentDirection] : null;
  const stageText =
    phase === "SHOW_START"
      ? "고양이 위치를 기억하세요"
      : phase === "SHOW_MOVES"
        ? `${moveStep + 1} / ${question.moves.length} 번째 이동`
        : phase === "ANSWERING"
          ? "고양이가 있을 칸을 클릭하세요"
          : isPractice
            ? lastTrial?.isCorrect
              ? "정답"
              : "오답"
            : "다음 문항을 준비합니다";

  return (
    <GameShell>
      <GamePlayHeader
        label="고양이 술래잡기"
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white px-6 py-6">
        <div className="flex h-14 items-center justify-center gap-3">
          {CurrentArrow ? (
            <>
              <CurrentArrow aria-hidden="true" className="size-9 text-[#3182f6]" strokeWidth={2} />
              <span className="text-[17px] font-bold text-[#191f28]">
                {currentDirection ? DIRECTION_LABEL[currentDirection] : ""}
              </span>
            </>
          ) : (
            <p aria-live="polite" className="text-[15px] font-semibold text-[#4e5968]">
              {stageText}
            </p>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {phase === "SHOW_START"
            ? `고양이 시작 위치 ${Math.floor(question.startIndex / GRID_SIZE) + 1}행 ${
                (question.startIndex % GRID_SIZE) + 1
              }열`
            : stageText}
        </p>

        <div
          className="mx-auto mt-4 grid w-fit gap-2"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {CELL_INDEXES.map((index) => {            const showsCat = phase === "SHOW_START" && question.startIndex === index;
            const isAnswerCell =
              phase === "FEEDBACK" && isPractice && question.finalIndex === index;
            const isWrongPick =
              phase === "FEEDBACK" &&
              isPractice &&
              lastTrial?.selectedIndex === index &&
              !lastTrial.isCorrect;
            const isPick = phase === "FEEDBACK" && lastTrial?.selectedIndex === index;

            return (
              <button
                key={index}
                type="button"
                disabled={phase !== "ANSWERING"}
                onClick={() => dispatch({ type: "ANSWER", index, now: performance.now() })}
                aria-label={`${Math.floor(index / GRID_SIZE) + 1}행 ${(index % GRID_SIZE) + 1}열`}
                className={`flex size-16 items-center justify-center rounded-2xl border transition-colors max-[420px]:size-14 ${
                  isAnswerCell
                    ? "border-[#00b26a] bg-[#f0fbf5]"
                    : isWrongPick
                      ? "border-[#f04452] bg-[#fff5f5]"
                      : isPick
                        ? "border-[#3182f6] bg-[#f7faff]"
                        : phase === "ANSWERING"
                          ? "border-[#e5e8eb] bg-white hover:border-[#3182f6] hover:bg-[#f7faff]"
                          : "border-[#f2f4f6] bg-[#fbfbfc]"
                }`}
              >
                {showsCat || isAnswerCell ? (
                  <Cat
                    aria-hidden="true"
                    className={`size-8 ${showsCat ? "text-[#191f28]" : "text-[#00b26a]"}`}
                    strokeWidth={1.5}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && phase === "FEEDBACK" && lastTrial
          ? lastTrial.isCorrect
            ? `정답 · ${formatReactionTime(lastTrial.reactionTimeMs)}`
            : "오답 · 초록색 칸이 정답이었어요"
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
