"use client";

import { useCallback, useEffect, useMemo, useReducer, useState } from "react";

import { RpsResultPanel, type RpsSaveStatus } from "@/components/games/rps/rps-result-panel";
import { saveRpsSession } from "@/lib/games/rps/rps-api";
import {
  HAND_ICON,
  HAND_LABEL,
  HAND_SHORTCUT,
  KEY_TO_HAND,
  MODE_COPY,
  PERSPECTIVE_COPY,
  ROUND_COPY,
} from "@/lib/games/rps/rps-labels";
import {
  appendRpsLocalHistory,
  type RpsLocalRecord,
} from "@/lib/games/rps/rps-local-history";
import { createRpsQuestion, HANDS } from "@/lib/games/rps/rps-question-factory";
import {
  createInitialRpsState,
  ROUND_DURATION_MS,
  rpsReducer,
  type RpsPhase,
} from "@/lib/games/rps/rps-reducer";
import { createRpsResult } from "@/lib/games/rps/rps-result";
import type { Hand, RpsMode, RpsResponse, RpsRound } from "@/lib/games/rps/rps-types";

/** 문항 공개 직전 신호를 보여주는 시간 */
const QUESTION_CUE_MS = 320;
/** 답변 직후 머무는 시간. 연습 모드는 정오답을 읽을 시간을 준다. */
const FEEDBACK_MS: Record<RpsMode, number> = { practice: 620, real: 160 };
const ROUND_INTRO_STEP_MS = 750;
const ROUND_OUTRO_MS = 900;

const MODES: readonly RpsMode[] = ["practice", "real"];
const PRACTICE_ROUNDS: readonly RpsRound[] = [1, 2, 3];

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
  mode: RpsMode,
  lastResponse: RpsResponse | null,
): ChoiceState {
  if (phase === "ANSWERING") return "idle";
  if (phase !== "ANSWER_EVALUATED" || !lastResponse) return "disabled";
  if (mode === "real") return hand === lastResponse.selectedHand ? "selected" : "disabled";
  if (hand === lastResponse.selectedHand) return lastResponse.isCorrect ? "correct" : "wrong";
  if (hand === lastResponse.correctHand) return "answer";
  return "disabled";
}

/** 라운드마다 새로 마운트해 카운트다운을 처음부터 보여준다. */
function RoundCountdown({ onFinish }: { onFinish: () => void }) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setCountdown(2), ROUND_INTRO_STEP_MS),
      window.setTimeout(() => setCountdown(1), ROUND_INTRO_STEP_MS * 2),
      window.setTimeout(onFinish, ROUND_INTRO_STEP_MS * 3),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, [onFinish]);

  return (
    <p
      aria-live="polite"
      className="mt-10 text-[56px] font-bold leading-none tabular-nums text-[#191f28]"
    >
      {countdown}
    </p>
  );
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

  const [remainingMs, setRemainingMs] = useState(0);
  const [saveStatus, setSaveStatus] = useState<RpsSaveStatus>("saving");
  const [localHistory, setLocalHistory] = useState<RpsLocalRecord[]>([]);

  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createRpsQuestion(currentRound, null, now), now });
  }, [currentRound]);

  const restart = useCallback(() => {
    setSaveStatus("saving");
    dispatch({ type: "RESET" });
  }, []);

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

  // 표시용 남은 시간만 갱신하고, 시간이 끝나면 라운드를 종료한다.
  useEffect(() => {
    if (roundEndsAt === null) return;

    const tick = () => {
      const remaining = roundEndsAt - performance.now();
      setRemainingMs(Math.max(0, remaining));
      if (remaining <= 0) dispatch({ type: "FINISH_ROUND" });
    };

    tick();
    const timer = window.setInterval(tick, 100);

    return () => window.clearInterval(timer);
  }, [roundEndsAt]);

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

  // 결과가 확정된 뒤 한 번만 저장한다.
  useEffect(() => {
    if (!result) return;

    let cancelled = false;

    const save = async () => {
      if (isLoggedIn) {
        try {
          await saveRpsSession(result);
          if (!cancelled) setSaveStatus("server");
          return;
        } catch {
          // 서버 저장에 실패하면 이 기기 기록으로 남긴다.
        }
      }

      const records = appendRpsLocalHistory(result);
      if (cancelled) return;

      setLocalHistory(records);
      setSaveStatus("local");
    };

    void save();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, result]);

  if (phase === "INTRO") {
    return (
      <div className="mx-auto w-full max-w-[560px] px-6 pb-16 pt-6 max-[640px]:px-5">
        <p className="text-center text-[15px] leading-7 text-[#4e5968]">
          모든 문항의 목표는 <strong className="font-semibold text-[#191f28]">내가 이기는 것</strong>
          입니다. 관점에 따라 고르는 손이 바뀝니다.
        </p>

        <ul className="mt-6 space-y-3 rounded-3xl bg-[#f9fafb] p-5">
          {(["ME", "OPPONENT"] as const).map((perspective) => (
            <li key={perspective} className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0 rounded-lg bg-white px-2 py-1 text-[12px] font-semibold text-[#3182f6]">
                {PERSPECTIVE_COPY[perspective].badge}
              </span>
              <p className="text-sm leading-6 text-[#4e5968]">
                {PERSPECTIVE_COPY[perspective].givenLabel}이 주어지면{" "}
                {PERSPECTIVE_COPY[perspective].instruction}.
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <div className="flex gap-1 rounded-2xl bg-[#f2f4f6] p-1">
            {MODES.map((candidate) => (
              <button
                key={candidate}
                type="button"
                onClick={() => dispatch({ type: "SELECT_MODE", mode: candidate })}
                aria-pressed={mode === candidate}
                className={`h-11 flex-1 rounded-xl text-[15px] font-semibold transition-colors ${
                  mode === candidate
                    ? "bg-white text-[#191f28] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                    : "text-[#8b95a1] hover:text-[#4e5968]"
                }`}
              >
                {MODE_COPY[candidate].label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-[13px] leading-6 text-[#8b95a1]">
            {MODE_COPY[mode].description}
          </p>
        </div>

        {mode === "practice" ? (
          <div className="mt-6">
            <p className="text-[13px] font-semibold text-[#4e5968]">연습할 라운드</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: "SELECT_ROUND", round: null })}
                aria-pressed={selectedRound === null}
                className={`h-10 rounded-xl px-4 text-sm font-semibold transition-colors ${
                  selectedRound === null
                    ? "bg-[#e8f1fe] text-[#1b64da]"
                    : "bg-[#f2f4f6] text-[#6b7684] hover:bg-[#e5e8eb]"
                }`}
              >
                전체
              </button>
              {PRACTICE_ROUNDS.map((round) => (
                <button
                  key={round}
                  type="button"
                  onClick={() => dispatch({ type: "SELECT_ROUND", round })}
                  aria-pressed={selectedRound === round}
                  className={`h-10 rounded-xl px-4 text-sm font-semibold transition-colors ${
                    selectedRound === round
                      ? "bg-[#e8f1fe] text-[#1b64da]"
                      : "bg-[#f2f4f6] text-[#6b7684] hover:bg-[#e5e8eb]"
                  }`}
                >
                  라운드 {round}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[13px] leading-6 text-[#8b95a1]">
              {selectedRound
                ? ROUND_COPY[selectedRound].description
                : "라운드 1 → 2 → 3을 차례로 진행합니다."}
            </p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => dispatch({ type: "START" })}
          className="mt-8 h-14 w-full rounded-2xl bg-[#3182f6] text-[16px] font-bold text-white transition-colors hover:bg-[#1b64da]"
        >
          시작하기
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto w-full max-w-[560px] px-6 pb-16 pt-2 max-[640px]:px-5">
        <RpsResultPanel
          result={result}
          saveStatus={saveStatus}
          localHistory={localHistory}
          isLoggedIn={isLoggedIn}
          onRestart={restart}
        />
      </div>
    );
  }

  if (phase === "ROUND_INTRO" || phase === "ROUND_FINISHED") {
    const isIntro = phase === "ROUND_INTRO";
    const isLastRound = roundIndex + 1 >= rounds.length;

    return (
      <div className="mx-auto w-full max-w-[560px] px-6 pb-16 pt-6 max-[640px]:px-5">
        <div className="rounded-3xl border border-[#e5e8eb] bg-white px-6 py-16 text-center">
          <p className="text-[13px] font-semibold text-[#3182f6]">
            라운드 {currentRound}
            {rounds.length > 1 ? ` / ${rounds.length}` : ""}
          </p>
          <h2 className="mt-2 text-[22px] font-bold tracking-[-0.02em] text-[#191f28]">
            {isIntro ? ROUND_COPY[currentRound].title : "라운드 종료"}
          </h2>
          <p className="mx-auto mt-3 max-w-[320px] text-[15px] leading-7 text-[#4e5968]">
            {isIntro
              ? ROUND_COPY[currentRound].description
              : isLastRound
                ? "결과를 정리하고 있습니다."
                : "다음 라운드로 넘어갑니다."}
          </p>
          {isIntro ? (
            <>
              <RoundCountdown key={roundIndex} onFinish={startRound} />
              <p className="mt-4 text-[13px] text-[#8b95a1]">
                {ROUND_DURATION_MS[currentRound] / 1000}초 동안 문항이 계속 나옵니다
              </p>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  if (!question) return null;

  const copy = PERSPECTIVE_COPY[question.perspective];
  const GivenIcon = HAND_ICON[question.givenHand];
  const isRevealed = phase !== "QUESTION_CUE";
  const remainingRatio = Math.min(1, remainingMs / ROUND_DURATION_MS[currentRound]);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const isPractice = mode === "practice";

  return (
    <div className="mx-auto w-full max-w-[560px] px-6 pb-16 pt-6 max-[640px]:px-5">
      <div className="flex items-baseline justify-between text-[13px] font-medium text-[#8b95a1]">
        <span>
          라운드 {currentRound}
          {rounds.length > 1 ? ` / ${rounds.length}` : ""}
        </span>
        <span className="tabular-nums">
          {isPractice
            ? `정답 ${responses.filter(({ isCorrect }) => isCorrect).length}`
            : `${responses.length}문항`}
          <span className="ml-3 font-semibold text-[#4e5968]">{remainingSeconds}초</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f2f4f6]">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            remainingSeconds <= 5 ? "bg-[#f04452]" : "bg-[#3182f6]"
          }`}
          style={{ width: `${remainingRatio * 100}%` }}
        />
      </div>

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
            ? `정답 · ${(lastResponse.reactionTimeMs / 1000).toFixed(2)}초`
            : `오답 · 정답은 ${HAND_LABEL[lastResponse.correctHand]}`
          : ""}
      </p>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={restart}
          className="text-[13px] font-medium text-[#8b95a1] underline-offset-2 hover:text-[#4e5968] hover:underline"
        >
          그만하기
        </button>
      </div>
    </div>
  );
}
