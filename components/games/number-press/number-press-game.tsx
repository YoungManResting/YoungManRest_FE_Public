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
  BOARD_SWITCH_MS,
  createInitialNumberPressState,
  createNumberBoard,
  createNumberPressResult,
  GRID_SIZE,
  numberPressReducer,
  PRESS_FLASH_MS,
  ROUND_DURATION_MS,
  type PressRule,
} from "@/lib/games/number-press/number-press-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";

const RULE_LABEL: Record<PressRule, string> = {
  SKIP_THREE: "3의 배수는 건너뛰고 작은 수부터",
  EVEN_ONLY: "짝수만 작은 수부터",
  ODD_DESCENDING: "홀수만 큰 수부터",
};

const RULE_SHORT_LABEL: Record<PressRule, string> = {
  SKIP_THREE: "3의 배수 건너뛰기",
  EVEN_ONLY: "짝수만",
  ODD_DESCENDING: "홀수 내림차순",
};

export function NumberPressGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(
    numberPressReducer,
    undefined,
    createInitialNumberPressState,
  );
  const {
    phase,
    mode,
    board,
    pressedCount,
    lastPress,
    completedBoards,
    trials,
    roundEndsAt,
    startedAt,
    finishedAt,
  } = state;

  const startRound = useCallback(() => {
    dispatch({ type: "START_ROUND", board: createNumberBoard(null), now: performance.now() });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  const isBoardCleared = board !== null && pressedCount >= board.sequence.length;

  // 보드를 다 누르면 규칙이 바뀐 새 보드를 내보낸다.
  useEffect(() => {
    if (phase !== "PLAYING" || !isBoardCleared || !board) return;

    const timer = window.setTimeout(() => {
      dispatch({
        type: "NEXT_BOARD",
        board: createNumberBoard(board.rule),
        now: performance.now(),
      });
    }, BOARD_SWITCH_MS);

    return () => window.clearTimeout(timer);
  }, [board, isBoardCleared, phase]);

  // 방금 누른 칸 강조는 잠깐만 남긴다.
  useEffect(() => {
    if (!lastPress) return;

    const timer = window.setTimeout(() => dispatch({ type: "CLEAR_FLASH" }), PRESS_FLASH_MS);

    return () => window.clearTimeout(timer);
  }, [lastPress]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createNumberPressResult({
      mode,
      trials,
      completedBoards,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [completedBoards, finishedAt, mode, phase, startedAt, trials]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              보드마다 규칙이 바뀝니다.{" "}
              <strong className="font-semibold text-[#191f28]">규칙에 맞는 순서</strong>대로 숫자를
              누르세요.
            </>
          }
          rules={[
            { badge: "3의 배수", text: "3, 6, 9처럼 3으로 나뉘는 숫자는 건너뜁니다." },
            { badge: "짝수만", text: "짝수만 작은 수부터 차례로 누릅니다." },
            { badge: "홀수 역순", text: "홀수만 큰 수부터 차례로 누릅니다." },
            { text: "규칙에 맞지 않는 숫자를 누르면 오답으로 기록되고 순서는 그대로 유지됩니다." },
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
          scoreLabel="입력 정확도"
          metrics={[
            { label: "평균 입력 간격", value: formatReactionTime(result.averageReactionTimeMs) },
            { label: "완성한 보드", value: `${result.detail.completedBoards}개` },
          ]}
          breakdowns={[
            {
              title: "규칙별 정확도",
              rows: result.detail.byRule.map(({ rule, ...stat }) => ({
                label: RULE_SHORT_LABEL[rule],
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
          eyebrow="숫자 누르기"
          title="규칙대로 순서 맞추기"
          description="보드 위 숫자를 규칙에 맞는 순서로 누릅니다."
        >
          <GameCountdown onFinish={startRound} />
          <p className="mt-4 text-[13px] text-[#8b95a1]">
            {ROUND_DURATION_MS / 1000}초 동안 보드가 계속 나옵니다
          </p>
        </GameStageCard>
      </GameShell>
    );
  }

  if (!board) return null;

  const isPractice = mode === "practice";
  const pressedNumbers = new Set(board.sequence.slice(0, pressedCount));

  return (
    <GameShell>
      <GamePlayHeader
        label="숫자 누르기"
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}입력`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white px-5 py-6">
        <p className="text-center text-[13px] font-semibold text-[#3182f6]">현재 규칙</p>
        <p className="mt-1 text-center text-[17px] font-bold text-[#191f28]">
          {RULE_LABEL[board.rule]}
        </p>
        <p className="mt-1 text-center text-[13px] text-[#8b95a1]">
          {pressedCount} / {board.sequence.length} 개 입력
        </p>

        <div
          className="mx-auto mt-5 grid w-fit gap-2"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {board.cells.map((value, index) => {
            const isPressed = pressedNumbers.has(value);
            const isFlashing = lastPress?.index === index;
            const flashClass = !isFlashing
              ? ""
              : lastPress.isCorrect
                ? "border-[#00b26a] bg-[#f0fbf5] text-[#00b26a]"
                : isPractice
                  ? "border-[#f04452] bg-[#fff5f5] text-[#f04452]"
                  : "border-[#b0b8c1] bg-[#f2f4f6] text-[#4e5968]";

            return (
              <button
                key={value}
                type="button"
                disabled={isBoardCleared || isPressed}
                onClick={() => dispatch({ type: "PRESS", index, now: performance.now() })}
                className={`size-16 rounded-2xl border text-[17px] font-bold tabular-nums transition-colors max-[420px]:size-14 ${
                  flashClass ||
                  (isPressed
                    ? "border-[#f2f4f6] bg-[#f9fafb] text-[#d1d6db]"
                    : "border-[#e5e8eb] bg-white text-[#191f28] hover:border-[#3182f6] hover:bg-[#f7faff]")
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold text-[#4e5968]"
      >
        {isBoardCleared
          ? "보드 완료! 새 규칙이 나옵니다"
          : isPractice && lastPress && !lastPress.isCorrect
            ? "규칙에 맞지 않는 숫자예요"
            : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
