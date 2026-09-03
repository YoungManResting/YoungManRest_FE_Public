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
  appointmentReducer,
  createAppointmentQuestion,
  createAppointmentResult,
  createInitialAppointmentState,
  MEMORIZE_MS,
  ROUND_DURATION_MS,
} from "@/lib/games/appointment/appointment-engine";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

const FEEDBACK_MS: Record<GameMode, number> = { practice: 900, real: 280 };

export function AppointmentGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(
    appointmentReducer,
    undefined,
    createInitialAppointmentState,
  );
  const { phase, mode, question, lastTrial, trials, roundEndsAt, startedAt, finishedAt } = state;

  const startRound = useCallback(() => {
    dispatch({
      type: "START_ROUND",
      question: createAppointmentQuestion(),
      now: performance.now(),
    });
  }, []);

  const finishRound = useCallback(() => dispatch({ type: "FINISH", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, finishRound);

  // 카드를 외울 시간을 준 뒤 질문으로 넘어간다.
  useEffect(() => {
    if (phase !== "MEMORIZE") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "SHOW_QUESTION", now: performance.now() }),
      MEMORIZE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [phase, question?.id]);

  useEffect(() => {
    if (phase !== "FEEDBACK") return;

    const timer = window.setTimeout(
      () => dispatch({ type: "NEXT_QUESTION", question: createAppointmentQuestion() }),
      FEEDBACK_MS[mode],
    );

    return () => window.clearTimeout(timer);
  }, [mode, phase]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createAppointmentResult({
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
              세 사람의 선택을 외운 뒤{" "}
              <strong className="font-semibold text-[#191f28]">질문의 조건</strong>에 맞는 답을
              고르세요.
            </>
          }
          rules={[
            { text: "카드는 4초 동안만 보입니다. 사람별 문장보다 항목별로 묶어 기억하세요." },
            { text: "질문이 '모두가 선택한 것'인지 '아무도 선택하지 않은 것'인지 꼭 확인하세요." },
            { text: "기억이 맞아도 조건을 반대로 읽으면 오답이 됩니다." },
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
              title: "질문 유형별 정확도",
              rows: [
                { label: "모두가 선택한 요일", stat: result.detail.byQuestionType.commonDay },
                { label: "아무도 선택하지 않은 장소", stat: result.detail.byQuestionType.unchosenPlace },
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
          eyebrow="약속 정하기"
          title="세 사람의 선택 기억하기"
          description="카드를 외운 뒤 질문 조건에 맞는 답을 고릅니다."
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
  const isMemorizing = phase === "MEMORIZE";

  return (
    <GameShell>
      <GamePlayHeader
        label="약속 정하기"
        counter={
          isPractice
            ? `정답 ${trials.filter(({ isCorrect }) => isCorrect).length}`
            : `${trials.length}문항`
        }
        remainingMs={remainingMs}
        totalMs={ROUND_DURATION_MS}
      />

      {isMemorizing ? (
        <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white p-6">
          <p className="text-center text-[13px] font-semibold text-[#3182f6]">
            선택을 기억하세요
          </p>
          <ul className="mt-4 space-y-3">
            {question.people.map(({ name, picks }) => (
              <li
                key={name}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#f9fafb] px-4 py-3"
              >
                <span className="text-[15px] font-bold text-[#191f28]">{name}</span>
                <span className="flex flex-wrap justify-end gap-1.5">
                  {picks.map((pick) => (
                    <span
                      key={pick}
                      className="rounded-lg bg-white px-2.5 py-1 text-[13px] font-semibold text-[#4e5968]"
                    >
                      {pick}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-6 rounded-3xl border border-[#e5e8eb] bg-white p-6">
          <p className="text-center text-[17px] font-bold text-[#191f28]">{question.prompt}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
            {question.options.map((option) => {
              const isSelected = lastTrial?.selected === option;
              const isAnswer = phase === "FEEDBACK" && isPractice && question.answer === option;
              const stateClass =
                phase === "ANSWERING"
                  ? "border-[#e5e8eb] text-[#191f28] hover:border-[#3182f6] hover:bg-[#f7faff]"
                  : isAnswer
                    ? "border-[#00b26a] bg-[#f0fbf5] text-[#00b26a]"
                    : isSelected
                      ? isPractice
                        ? "border-[#f04452] bg-[#fff5f5] text-[#f04452]"
                        : "border-[#3182f6] bg-[#f7faff] text-[#3182f6]"
                      : "border-[#f2f4f6] text-[#b0b8c1]";

              return (
                <button
                  key={option}
                  type="button"
                  disabled={phase !== "ANSWERING"}
                  onClick={() => dispatch({ type: "ANSWER", option, now: performance.now() })}
                  className={`h-13 rounded-2xl border bg-white text-[15px] font-semibold transition-colors ${stateClass}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p
        aria-live="polite"
        className="mt-4 h-6 text-center text-sm font-semibold tabular-nums text-[#4e5968]"
      >
        {isPractice && phase === "FEEDBACK" && lastTrial
          ? lastTrial.isCorrect
            ? `정답 · ${formatReactionTime(lastTrial.reactionTimeMs)}`
            : `오답 · 정답은 ${lastTrial.answer}`
          : ""}
      </p>

      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </GameShell>
  );
}
