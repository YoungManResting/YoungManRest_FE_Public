"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { revealGamePanel } from "@/components/games/shared/game-panel-ref";

import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import {
  GameQuitButton,
  GameShell,
  GameStageCard,
} from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import {
  HAND_LABEL,
  HAND_SHORTCUT,
  KEY_TO_HAND,
  PERSPECTIVE_COPY,
  ROUND_COPY,
} from "@/lib/games/rps/rps-labels";
import { createRpsQuestion, HANDS } from "@/lib/games/rps/rps-question-factory";
import {
  createInitialRpsState,
  rpsRoundDuration,
  PRACTICE_QUESTION_MS,
  rpsReducer,
  type RpsPhase,
} from "@/lib/games/rps/rps-reducer";
import { createRpsResult } from "@/lib/games/rps/rps-result";
import type { Hand, RpsResponse, RpsQuestion } from "@/lib/games/rps/rps-types";
import {
  formatReactionTime,
  formatSeconds,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";
import { RpsHand, RpsPlayer } from "@/components/games/rps/rps-art";
import styles from "@/components/games/rps/rps-game.module.css";

/** 문항 공개 직전 신호를 보여주는 시간 */
const QUESTION_CUE_MS = 320;
/** 답변 직후 머무는 시간. 연습 모드는 정오답을 읽을 시간을 준다. */
const FEEDBACK_MS: Record<GameMode, number> = { practice: 10_000, real: 160 };
const ROUND_OUTRO_MS = 900;

const MODE_DESCRIPTION: Record<GameMode, string> = {
  practice: "두 입장이 섞이는 20초 연습입니다. 문항마다 정답을 확인합니다.",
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

function PracticeFeedback({ response, question, onClose }: { response: RpsResponse; question: RpsQuestion; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className={styles.feedbackDialog} aria-labelledby="rps-feedback-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <p>연습 피드백</p>
    <div className={styles.feedbackMark} data-correct={response.isCorrect} aria-hidden="true">{response.isCorrect ? "✓" : "×"}</div>
    <h2 id="rps-feedback-title">{response.selectedHand === null ? "시간이 초과되었습니다." : response.isCorrect ? "정답입니다." : "오답입니다."}</h2>
    <p>정답은 {HAND_LABEL[response.correctHand]}입니다.</p>
    <p>{question.perspective === "ME" ? `상대가 ${HAND_LABEL[question.givenHand]}를 냈으므로, 내가 이기는 ${HAND_LABEL[response.correctHand]}를 고릅니다.` : `내 손 ${HAND_LABEL[question.givenHand]}에 지는 ${HAND_LABEL[response.correctHand]}를 상대의 손으로 골라야 내가 이깁니다.`}</p>
    <p className={styles.help}>10초 후 자동으로 이어집니다.</p>
    <button autoFocus className={styles.feedbackClose} onClick={onClose}>닫기</button>
  </dialog>;
}

export function RpsGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(rpsReducer, undefined, createInitialRpsState);
  const {
    phase,
    mode,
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

  const startRound = () => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createRpsQuestion(currentRound, now), now });
  };

  const finishRound = useCallback(() => dispatch({ type: "FINISH_ROUND", now: performance.now() }), []);
  const clockMs = useRoundClock(roundEndsAt, finishRound);
  const remainingMs = state.pausedRemainingMs ?? clockMs;
  const expireQuestion = useCallback(() => {
    if (question) dispatch({ type: "SUBMIT_ANSWER", questionId: question.id, hand: null, now: performance.now() });
  }, [question]);
  useRoundClock(mode === "practice" && phase === "ANSWERING" && question ? question.startedAt + PRACTICE_QUESTION_MS : null, expireQuestion);

  // 문항 공개 신호 후 실제 답변 가능 상태로 전환한다.
  useEffect(() => {
    if (phase !== "QUESTION_CUE") return;

    const timer = window.setTimeout(
      () => { if (question) dispatch({ type: "REVEAL_QUESTION", questionId: question.id, now: performance.now() }); },
      QUESTION_CUE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [phase, question]);

  // 답변 처리 후 다음 문항으로 넘어간다.
  useEffect(() => {
    if (phase !== "ANSWER_EVALUATED" || !question) return;

    const timer = window.setTimeout(() => {
      const now = performance.now();
      dispatch({
        type: "NEXT_QUESTION",
        questionId: question.id,
        question: createRpsQuestion(currentRound, now, mode === "practice" ? responses.map((response) => response.perspective) : []),
        now,
      });
    }, FEEDBACK_MS[mode]);

    return () => window.clearTimeout(timer);
  }, [currentRound, mode, phase, question, responses]);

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
      if (!hand || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;

      event.preventDefault();
      if (question) dispatch({ type: "SUBMIT_ANSWER", questionId: question.id, hand, now: performance.now() });
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, question]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;

    return createRpsResult({
      mode,
      rounds,
      responses,
      durationMs: Math.round(finishedAt - startedAt),
    });
  }, [phase, startedAt, finishedAt, mode, rounds, responses]);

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
          rules={[...(["ME", "OPPONENT"] as const).map((perspective) => ({
            badge: PERSPECTIVE_COPY[perspective].badge,
            text: `${PERSPECTIVE_COPY[perspective].givenLabel}이 주어지면 ${PERSPECTIVE_COPY[perspective].instruction}.`,
          })), { text: "방향키 ← 가위 · ↓ 바위 · → 보로 응답합니다. 강조된 인물이 현재 선택할 입장입니다." },
          { text: "연습은 20초입니다. 실전의 1·2라운드는 각 40초, 두 관점이 섞이는 3라운드는 100초입니다." },
          { text: mode === "practice" ? "연습은 5초간 무응답 시 시간 초과로 처리합니다. 피드백 중에는 시간이 멈추며, 10초 후 또는 닫기를 누르면 이어집니다." : "실전은 문항별 정답 공개 없이 라운드 제한시간 동안 이어집니다." }]}
          mode={mode}
          onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
          modeDescription={MODE_DESCRIPTION[mode]}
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
            mode === "practice" ? "두 입장 연습" : "라운드 1~3",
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
                label: mode === "practice" ? "두 입장 연습" : `라운드 ${round} · ${ROUND_COPY[round].title}`,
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
          eyebrow={mode === "practice" ? "가위바위보 연습" : `라운드 ${currentRound} / ${rounds.length}`}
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
                {rpsRoundDuration(mode, currentRound) / 1000}초 동안 문항이 계속 나옵니다
              </p>
            </>
          ) : null}
        </GameStageCard>
      </GameShell>
    );
  }

  if (!question) return null;

  const copy = PERSPECTIVE_COPY[question.perspective];
  const isRevealed = phase !== "QUESTION_CUE";
  const isPractice = mode === "practice";
  const questionNumber = responses.filter((response) => response.round === currentRound).length + (phase === "ANSWER_EVALUATED" ? 0 : 1);

  return (
    <section className={styles.surface} aria-label="가위바위보 게임">
      <div ref={revealGamePanel} className={styles.panel}>
      <header className={styles.header}><b>{questionNumber}</b><p>‘나’ 혹은 ‘상대’의 입장에서 가위바위보를 해 주세요.</p><time>{String(Math.floor(Math.ceil(remainingMs / 1000) / 60)).padStart(2, "0")}:{String(Math.ceil(remainingMs / 1000) % 60).padStart(2, "0")}</time></header>
      <div className={styles.body}>
      <h2>{isRevealed ? "가위 바위 보!" : "가위 바위…"}</h2>
      <div className={styles.match}>
        {(["ME", "OPPONENT"] as const).map((perspective) => {
          const active = question.perspective === perspective;
          const hand = active ? lastResponse?.selectedHand : isRevealed ? question.givenHand : null;
          return <div key={perspective} className={styles.side} data-opponent={perspective === "OPPONENT"}>
            <div className={styles.player} data-active={active}><div><RpsPlayer opponent={perspective === "OPPONENT"} /></div><b>{perspective === "ME" ? "나" : "상대"}</b><span className="sr-only">{active ? "현재 선택할 입장" : "제시된 손"}</span></div>
            <div className={styles.card} data-given={!active && isRevealed} aria-label={`${perspective === "ME" ? "나" : "상대"}: ${hand ? HAND_LABEL[hand] : "물음표"}`}>{hand ? <RpsHand hand={hand} /> : <span>?</span>}</div>
          </div>;
        })}
      </div>
      <div className={styles.keys}>
        {HANDS.map((hand) => {
          const choiceState = getChoiceState(hand, phase, mode, lastResponse);

          return (
            <button
              key={hand}
              type="button"
              disabled={phase !== "ANSWERING"}
              onClick={() => dispatch({ type: "SUBMIT_ANSWER", questionId: question.id, hand, now: performance.now() })}
              aria-label={`${HAND_LABEL[hand]} ${HAND_SHORTCUT[hand]}`}
              className={`${styles.key} ${CHOICE_CLASS[choiceState]}`}
            >
              <span>{HAND_SHORTCUT[hand]}</span>
              <small>{HAND_LABEL[hand]}</small>
            </button>
          );
        })}
      </div>

      {isPractice && phase === "ANSWER_EVALUATED" && lastResponse ? <PracticeFeedback response={lastResponse} question={question} onClose={() => {
        const now = performance.now();
        dispatch({ type: "NEXT_QUESTION", questionId: question.id, question: createRpsQuestion(currentRound, now, responses.map((response) => response.perspective)), now });
      }} /> : null}

      </div></div>
      <p className={styles.help}>{mode === "practice" ? "연습" : `라운드 ${currentRound} / 3`} · {copy.badge}</p>
      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </section>
  );
}
