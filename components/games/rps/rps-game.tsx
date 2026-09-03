"use client";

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
  HAND_ICON,
  HAND_LABEL,
  HAND_SHORTCUT,
  KEY_TO_HAND,
  PERSPECTIVE_COPY,
  ROUND_COPY,
} from "@/lib/games/rps/rps-labels";
import { createRpsQuestion, HANDS } from "@/lib/games/rps/rps-question-factory";
import {
  createInitialRpsState,
  ROUND_DURATION_MS,
  rpsReducer,
  type RpsPhase,
} from "@/lib/games/rps/rps-reducer";
import { createRpsResult } from "@/lib/games/rps/rps-result";
import type { Hand, RpsResponse, RpsRound } from "@/lib/games/rps/rps-types";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

/** 문항 공개 직전 신호를 보여주는 시간 */
const QUESTION_CUE_MS = 320;
/** 답변 직후 머무는 시간. 연습 모드는 정오답을 읽을 시간을 준다. */
const FEEDBACK_MS: Record<GameMode, number> = { practice: 620, real: 160 };
const ROUND_OUTRO_MS = 900;

const ROUND_OPTIONS: ReadonlyArray<{ value: RpsRound | null; label: string }> = [
  { value: null, label: "전체" },
  { value: 1, label: "라운드 1" },
  { value: 2, label: "라운드 2" },
  { value: 3, label: "라운드 3" },
];

const MODE_DESCRIPTION: Record<GameMode, string> = {
  practice: "문항마다 정답을 바로 알려줍니다. 라운드를 골라 반복할 수 있어요.",
  real: "정답을 알려주지 않고 라운드 1 → 2 → 3을 이어서 진행합니다.",
};

type ChoiceState = "idle" | "disabled" | "selected" | "correct" | "wrong" | "answer";

const CHOICE_CLASS: Record<ChoiceState, string> = {
  idle: "border-[#e5e8eb] text-[#191f28] hover:border-[#3182f6] hover:bg-[#f7faff] active:scale-[0.98]",
  disabled: "border-[#f2f4f6] text-[#b0b8c1]",
  selected: "border-[#3182f6] bg-[#f7faff] text-[#3182f6]",
  correct: "border-[#00b26a] bg-[#f0fbf5] text-[#00b26a]",
  wrong: "border-[#f04452] bg-[#fff5f5] text-[#f04452]",
  answer: "border-dashed border-[#00b26a] text-[#00b26a]",
};

function getChoiceState(
  hand: Hand,
  phase: RpsPhase,
  mode: GameMode,
  lastResponse: RpsResponse | null,
): ChoiceState {
  if (phase === "ANSWERING") return "idle";
  if (phase !== "ANSWER_EVALUATED" || !lastResponse) return "disabled";
  if (mode === "real") return hand === lastResponse.selectedHand ? "selected" : "disabled";
  if (hand === lastResponse.selectedHand) return lastResponse.isCorrect ? "correct" : "wrong";
  if (hand === lastResponse.correctHand) return "answer";
  return "disabled";
}

export function RpsGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(rpsReducer, undefined, createInitialRpsState);
  const {
    phase,
    mode,
    selectedRound,
    rounds,
    roundIndex,
    question,
    lastResponse,
    responses,
    roundEndsAt,
    startedAt,
    finishedAt,
  } = state;
  const currentRound = rounds[roundIndex];

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createRpsQuestion(currentRound, null, now), now });
  }, [currentRound]);

  const finishRound = useCallback(() => dispatch({ type: "FINISH_ROUND" }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  // 문항 공개 신호 후 실제 답변 가능 상태로 전환한다.
  useEffect(() => {
    if (phase !== "QUESTION_CUE") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "REVEAL_QUESTION", now: performance.now() }),
      QUESTION_CUE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [phase, question?.id]);

  // 답변 처리 후 다음 문항으로 넘어간다.
  useEffect(() => {
    if (phase !== "ANSWER_EVALUATED") return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      dispatch({
        type: "NEXT_QUESTION",
        question: createRpsQuestion(currentRound, question, now),
        now,
      });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [currentRound, mode, phase, question]);

  // 라운드가 끝나면 다음 라운드 또는 결과로 이동한다.
  useEffect(() => {
    if (phase !== "ROUND_FINISHED") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "NEXT_ROUND", now: performance.now() }),
      ROUND_OUTRO_MS,
    );

    return () => window.clearTimeout(timer);
  }, [phase]);

  // 키보드 입력은 답변 가능 상태에서만 받고, 상태가 바뀌면 해제한다.
  useEffect(() => {
    if (phase !== "ANSWERING") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const hand = KEY_TO_HAND[event.key];
      if (!hand || event.repeat) return;

      event.preventDefault();
      dispatch({ type: "SUBMIT_ANSWER", hand, now: performance.now() });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createRpsResult({
      mode,
      rounds,
      responses,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [finishedAt, mode, phase, responses, rounds, startedAt]);

  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={
            <>
              모든 문항의 목표는{" "}
              <strong className="font-semibold text-[#191f28]">내가 이기는 것</strong>입니다. 관점에
              따라 고르는 손이 바뀝니다.
            </>
          }
          rules={(["ME", "OPPONENT"] as const).map((perspective) => ({
            badge: PERSPECTIVE_COPY[perspective].badge,
            text: `${PERSPECTIVE_COPY[perspective].givenLabel}이 주어지면 ${PERSPECTIVE_COPY[perspective].instruction}.`,
          }))}
          mode={mode}
          onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
          modeDescription={MODE_DESCRIPTION[mode]}
          options={
            mode === "practice" ? (
              <GameOptionGroup
                label="연습할 라운드"
                options={ROUND_OPTIONS}
                value={selectedRound}
                onChange={(round) => dispatch({ type: "SELECT_ROUND", round })}
                description={
                  selectedRound
                    ? ROUND_COPY[selectedRound].description
                    : "라운드 1 → 2 → 3을 차례로 진행합니다."
                }
              />
            ) : null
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
            result.selectedRound ? `라운드 ${result.selectedRound}` : "라운드 1~3",
            formatSeconds(result.durationMs),
          ].join(" · ")}
          metrics={[
            { label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) },
            { label: "최고 연속 정답", value: `${result.bestStreak}개` },
          ]}
          breakdowns={[
            {
              title: "관점별 정확도",
              rows: (["ME", "OPPONENT"] as const).map((perspective) => ({
                label: PERSPECTIVE_COPY[perspective].badge,
                stat: result.detail.byPerspective[perspective],
              })),
            },
            {
              title: "라운드별 정확도",
              rows: result.detail.byRound.map(({ round, ...stat }) => ({
                label: `라운드 ${round} · ${ROUND_COPY[round].title}`,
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

  if (phase === "ROUND_INTRO" || phase === "ROUND_FINISHED") {
    const isIntro = phase === "ROUND_INTRO";
    const isLastRound = roundIndex + 1 >= rounds.length;

    return (
      <GameShell>
        <GameStageCard
          eyebrow={`라운드 ${currentRound}${rounds.length > 1 ? ` / ${rounds.length}` : ""}`}
          title={isIntro ? ROUND_COPY[currentRound].title : "라운드 종료"}
          description={
            isIntro
              ? ROUND_COPY[currentRound].description
              : isLastRound
                ? "결과를 정리하고 있습니다."
                : "다음 라운드로 넘어갑니다."
          }
        >
          {isIntro ? (
            <>
              <GameCountdown key={roundIndex} onFinish={startRound} />
              <p className="mt-4 text-[13px] text-[#8b95a1]">
                {ROUND_DURATION_MS[currentRound] / 1000}초 동안 문항이 계속 나옵니다
              </p>
            </>
          ) : null}
        </GameStageCard>
      </GameShell>
    );
  }

  if (!question) return null;

  const copy = PERSPECTIVE_COPY[question.perspective];
  const GivenIcon = HAND_ICON[question.givenHand];
  const isRevealed = phase !== "QUESTION_CUE";
  const isPractice = mode === "practice";

  return (
    <GameShell>
      <GamePlayHeader
        label={`라운드 ${currentRound}${rounds.length > 1 ? ` / ${rounds.length}` : ""}`}
        counter={
          isPractice
            ? `정답 ${responses.filter(({ isCorrect }) => isCorrect).length}`
            : `${responses.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS[currentRound]}
      />

      <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white px-6 py-8 text-center">
        <span
          className={`inline-block rounded-lg px-2.5 py-1 text-[12px] font-semibold ${
            question.perspective === "ME"
              ? "bg-[#e8f1fe] text-[#1b64da]"
              : "bg-[#f3eeff] text-[#6b47c9]"
          }`}
        >
          {copy.badge}
        </span>
        <p className="mt-4 text-[13px] font-medium text-[#8b95a1]">{copy.givenLabel}</p>
        <div className="mt-3 flex h-20 items-center justify-center">
          {isRevealed ? (
            <GivenIcon aria-hidden="true" className="size-16 text-[#191f28]" strokeWidth={1.5} />
          ) : (
            <span className="size-14 animate-pulse rounded-full bg-[#f2f4f6]" />
          )}
        </div>
        <p className="mt-1 h-7 text-[20px] font-bold text-[#191f28]">
          {isRevealed ? HAND_LABEL[question.givenHand] : ""}
        </p>
        <p className="mt-4 text-[15px] font-semibold text-[#333d4b]">{copy.instruction}</p>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        {HANDS.map((hand) => {
          const ChoiceIcon = HAND_ICON[hand];
          const choiceState = getChoiceState(hand, phase, mode, lastResponse);

          return (
            <button
              key={hand}
              type="button"
              disabled={phase !== "ANSWERING"}
              onClick={() => dispatch({ type: "SUBMIT_ANSWER", hand, now: performance.now() })}
              className={`flex h-26 flex-col items-center justify-center gap-1.5 rounded-2xl border bg-white transition-all ${CHOICE_CLASS[choiceState]}`}
            >
              <ChoiceIcon aria-hidden="true" className="size-8" strokeWidth={1.5} />
              <span className="text-[15px] font-semibold">{HAND_LABEL[hand]}</span>
              <span className="text-[11px] font-medium text-[#b0b8c1]">{HAND_SHORTCUT[hand]}</span>
            </button>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && lastResponse
          ? lastResponse.isCorrect
            ? `정답 · ${formatReactionTime(lastResponse.reactionTimeMs)}`
            : `오답 · 정답은 ${HAND_LABEL[lastResponse.correctHand]}`
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
