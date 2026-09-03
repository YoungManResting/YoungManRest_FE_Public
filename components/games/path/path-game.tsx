"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag } from "lucide-react";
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
  CELL_COUNT,
  createInitialPathState,
  createPathPuzzle,
  createPathResult,
  GRID_SIZE,
  pathReducer,
  ROUND_DURATION_MS,
  type Direction,
} from "@/lib/games/path/path-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 1_000, real: 420 };

const CELL_INDEXES = Array.from({ length: CELL_COUNT }, (_, index) => index);

const DIRECTION_ICON: Record<Direction, LucideIcon> = {
  UP: ArrowUp,
  DOWN: ArrowDown,
  LEFT: ArrowLeft,
  RIGHT: ArrowRight,
};

const DIRECTION_LABEL: Record<Direction, string> = {
  UP: "위로 이동",
  DOWN: "아래로 이동",
  LEFT: "왼쪽으로 이동",
  RIGHT: "오른쪽으로 이동",
};

/** 십자 모양 방향 버튼 배치 */
const DIRECTION_PLACEMENT: Record<Direction, string> = {
  UP: "col-start-2 row-start-1",
  LEFT: "col-start-1 row-start-2",
  DOWN: "col-start-2 row-start-2",
  RIGHT: "col-start-3 row-start-2",
};

const KEY_TO_DIRECTION: Record<string, Direction | undefined> = {
  ArrowUp: "UP",
  ArrowDown: "DOWN",
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
};

export function PathGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(pathReducer, undefined, createInitialPathState);
  const {
    phase,
    mode,
    puzzle,
    position,
    moves,
    lastTrial,
    trials,
    roundEndsAt,
    startedAt,
    finishedAt,
  } = state;

  const startRound = useCallback(() => {
    dispatch({ type: "START_ROUND", puzzle: createPathPuzzle(), now: performance.now() });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(() => {
      dispatch({ type: "NEXT_QUESTION", puzzle: createPathPuzzle(), now: performance.now() });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  useEffect(() => {
    if (phase !== "PLAYING") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = KEY_TO_DIRECTION[event.key];
      if (!direction) return;

      event.preventDefault();
      dispatch({ type: "MOVE", direction, now: performance.now() });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createPathResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) });
  }, [finishedAt, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              깃발까지 <strong className="font-semibold text-[#191f28]">최소 이동</strong>으로
              도착하세요. 한 칸이라도 더 움직이면 오답입니다.
            </>
          }
          rules={[
            { text: "움직이기 전에 어디서 방향을 바꿀지 경로를 먼저 정하세요." },
            { text: "벽과 격자 밖으로 가는 입력은 이동으로 세지 않습니다." },
            { text: "화살표 키 또는 화면의 방향 버튼으로 움직입니다." },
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
          scoreLabel="최소 경로 달성률"
          metrics={[
            { label: "평균 풀이 시간", value: formatReactionTime(result.averageReactionTimeMs) },
            {
              label: "평균 초과 이동",
              value:
                result.detail.averageExtraMoves === null
                  ? "—"
                  : `${result.detail.averageExtraMoves}칸`,
            },
          ]}
          breakdowns={[
            {
              title: "경로 길이별 달성률",
              rows: [
                { label: "최소 5칸 이하", stat: result.detail.byLength.short },
                { label: "최소 6칸 이상", stat: result.detail.byLength.long },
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
          eyebrow="길 만들기"
          title="최소 이동으로 도착하기"
          description="벽을 피해 깃발까지 가는 가장 짧은 경로를 찾습니다."
        >
          <GameCountdown onFinish={startRound} />
          <p className="mt-4 text-[13px] text-[#8b95a1]">
            {ROUND_DURATION_MS / 1000}초 동안 문항이 계속 나옵니다
          </p>
        </GameStageCard>
      </GameShell>
    );
  }

  if (!puzzle) return null;

  const isPractice = mode === "practice";
  const isCleared = phase === "FEEDBACK";

  return (
    <GameShell>
      <GamePlayHeader
        label="길 만들기"
        counter={
          isPractice
            ? `최소 경로 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white px-5 py-6">
        <p className="text-center text-[13px] font-medium text-[#8b95a1]">
          이동 {moves}칸
          {isPractice ? ` · 최소 ${puzzle.shortest}칸` : ""}
        </p>

        <p className="sr-only" aria-live="polite">
          현재 위치 {Math.floor(position / GRID_SIZE) + 1}행 {(position % GRID_SIZE) + 1}열, 목표{" "}
          {Math.floor(puzzle.goal / GRID_SIZE) + 1}행 {(puzzle.goal % GRID_SIZE) + 1}열, 이동{" "}
          {moves}칸
        </p>

        <div
          aria-hidden="true"
          className="mx-auto mt-4 grid w-fit gap-1.5"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {CELL_INDEXES.map((index) => {
            const isWall = puzzle.walls.includes(index);
            const isGoal = puzzle.goal === index;
            const isCurrent = position === index;

            return (
              <div
                key={index}
                className={`flex size-13 items-center justify-center rounded-xl max-[420px]:size-11 ${
                  isWall
                    ? "bg-[#333d4b]"
                    : isCurrent
                      ? isCleared
                        ? "bg-[#00b26a]"
                        : "bg-[#3182f6]"
                      : isGoal
                        ? "bg-[#e8f1fe]"
                        : "bg-[#f2f4f6]"
                }`}
              >
                {isGoal && !isCurrent ? (
                  <Flag className="size-5 text-[#1b64da]" strokeWidth={2} />
                ) : null}
                {isCurrent ? <span className="size-3 rounded-full bg-white" /> : null}
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-6 grid w-fit grid-cols-3 grid-rows-2 gap-2">
          {(["UP", "LEFT", "DOWN", "RIGHT"] as const).map((direction) => {
            const Icon = DIRECTION_ICON[direction];

            return (
              <button
                key={direction}
                type="button"
                disabled={phase !== "PLAYING"}
                onClick={() => dispatch({ type: "MOVE", direction, now: performance.now() })}
                aria-label={DIRECTION_LABEL[direction]}
                className={`flex size-14 items-center justify-center rounded-2xl border border-[#e5e8eb] bg-white text-[#4e5968] transition-colors hover:border-[#3182f6] hover:bg-[#f7faff] disabled:border-[#f2f4f6] disabled:text-[#d1d6db] ${DIRECTION_PLACEMENT[direction]}`}
              >
                <Icon aria-hidden="true" className="size-6" strokeWidth={2} />
              </button>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && lastTrial
          ? lastTrial.isCorrect
            ? `정답 · 최소 ${lastTrial.shortest}칸으로 도착`
            : `오답 · 최소 ${lastTrial.shortest}칸인데 ${lastTrial.moves}칸 이동`
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
