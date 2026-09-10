"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GamePracticeFeedback } from "@/components/games/shared/game-practice-feedback";
import { GameTimeoutNotice } from "@/components/games/shared/game-timeout-notice";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { BusArt, FoodArt, MapBuilding } from "@/components/games/appointment/appointment-art";
import {
  ANSWER_DURATION_MS, QUESTIONS_PER_ROUND, ROUNDS, ROUND_LABELS, PROMPTS,
  appointmentReducer, createAppointmentQuestion, createAppointmentResult, createInitialAppointmentState,
  type AppointmentQuestion,
} from "@/lib/games/appointment/appointment-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/appointment/appointment-game.module.css";

function Choices({ question, picks, answering, answer, selected, onAnswer }: {
  question: AppointmentQuestion; picks?: string[]; answering: boolean; answer?: string; selected?: string | null; onAnswer: (option: string) => void;
}) {
  const { round, options } = question;
  const values = round === "place" ? options : picks ?? options;
  if (round === "bus" && picks) return <div className={styles.bus}><BusArt numbers={picks} /></div>;
  return <div className={round === "place" ? styles.map : round === "menu" ? picks ? styles.tray : styles.menuChoices : picks ? styles.memoryCards : styles.choices} data-round={round}>
    {round === "place" ? <><div className={styles.verticalRoad} aria-hidden="true" /><div className={styles.horizontalRoad} aria-hidden="true" /></> : null}
    {values.map((option) => {
      const content = round === "place" ? <MapBuilding index={Number(option)} /> : round === "menu" ? <FoodArt name={option} /> : option;
      const label = round === "place" ? `${Math.floor(Number(option) / 4) + 1}행 ${Number(option) % 4 + 1}열` : round === "weekday" ? `${option}요일` : round === "bus" ? `${option}번 버스` : option;
      const data = { "data-highlight": picks?.includes(option), "data-correct": answer === option, "data-selected": selected === option,
        style: round === "place" ? { gridColumn: Number(option) % 4 + (Number(option) % 4 >= 2 ? 2 : 1), gridRow: Math.floor(Number(option) / 4) + (Number(option) >= 8 ? 2 : 1) } : undefined };
      return picks ? <div key={option} className={styles.item} {...data} aria-label={label}>{content}</div>
        : <button key={option} type="button" className={styles.item} {...data} aria-label={label} disabled={!answering} onClick={() => onAnswer(option)}>{content}</button>;
    })}
  </div>;
}

export function AppointmentGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(appointmentReducer, undefined, createInitialAppointmentState);
  const { phase, mode, roundIndex, question, personIndex, deadline, trials, startedAt, finishedAt } = state;
  const round = ROUNDS[roundIndex];
  const startRound = useCallback(() => dispatch({ type: "START_ROUND", question: createAppointmentQuestion(round, 0, mode), now: performance.now() }), [round, mode]);
  const tick = useCallback(() => {
    if (question) dispatch({ type: "TICK", questionId: question.id, now: performance.now() });
  }, [question]);
  const remainingMs = useRoundClock(deadline, tick);
  useEffect(() => {
    if (question) panelRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [question]);
  const nextQuestion = useCallback(() => {
    if (question) dispatch({ type: "NEXT_QUESTION", questionId: question.id, question: createAppointmentQuestion(mode === "practice" ? ROUNDS[Math.min(roundIndex + 1, ROUNDS.length - 1)] : round, mode === "practice" ? 0 : question.index + 1, mode), now: performance.now() });
  }, [round, roundIndex, question, mode]);
  useEffect(() => {
    if (phase !== "FEEDBACK" || mode === "practice") return;
    const timer = window.setTimeout(nextQuestion, trials.at(-1)?.timedOut ? 1500 : 250);
    return () => window.clearTimeout(timer);
  }, [phase, mode, nextQuestion, trials]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null
    ? createAppointmentResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null,
  [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") return <GameShell><GameIntro
    description={<>세 친구가 보여주는 정보를 기억하고 <strong className="font-semibold text-[#191f28]">모두의 공통 선호</strong> 또는 <strong className="font-semibold text-[#191f28]">아무도 타지 않은 버스</strong>를 찾으세요.</>}
    rules={[
      { text: "요일 → 지도 위치 → 음식 메뉴 → 버스 번호 순서입니다. 연습은 유형별 1문항씩 총 4문항, 실전은 라운드별 10문항씩 총 40문항입니다." },
      { text: "영희·철수·미미의 정보는 한 사람씩 1초 동안만 보입니다. 앞사람의 정보는 다시 볼 수 없습니다." },
      { text: "세 사람의 정보가 사라지면 3초 안에 답을 클릭하세요. 선택 즉시 제출됩니다." },
      { text: "1~3라운드는 세 사람 모두가 선호하는 항목을, 4라운드는 아무도 타지 않은 버스 번호를 선택하세요." },
    ]}
    mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })}
    options={<p className={styles.modeHelp}>{mode === "practice" ? "연습: 세 사람의 정보와 정답의 근거를 확인한 뒤 닫기를 누르면 다음 유형으로 넘어갑니다." : "실전: 정답 공개 없이 다음 문항으로 자동 이동합니다."}</p>}
    onStart={() => dispatch({ type: "START" })}
  /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={[MODE_LABEL[mode], formatSeconds(result.durationMs)].join(" · ")}
    metrics={[{ label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "시간 초과", value: `${result.detail.timeoutCount}문항` }, { label: "최고 연속 정답", value: `${result.bestStreak}문항` }]}
    breakdowns={[{ title: "라운드별 정확도", rows: result.detail.byRound.map(({ round: value, ...stat }) => ({ label: ROUND_LABELS[value], stat })) }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })}
  /></GameShell>;
  if (phase === "READY") return <GameShell><GameStageCard eyebrow={`약속 정하기 · 라운드 ${roundIndex + 1}`} title={round === "bus" ? "아무도 타지 않은 버스 찾기" : `모두가 선호하는 ${ROUND_LABELS[round]} 찾기`} description="한 사람씩 1초 동안 기억한 뒤, 3초 안에 답을 선택하세요."><GameCountdown onFinish={startRound} /></GameStageCard></GameShell>;
  if (phase === "ROUND_END") return <GameShell><GameStageCard eyebrow={mode === "practice" ? "약속 정하기 연습 종료" : `라운드 ${roundIndex + 1} 종료`} title={mode === "practice" ? "4문항의 연습을 마쳤습니다" : `${ROUND_LABELS[round]} 문제를 마쳤습니다`} description={mode === "practice" ? "요일·위치·메뉴·버스의 네 유형을 모두 연습했습니다." : roundIndex < 3 ? `다음은 ${ROUND_LABELS[ROUNDS[roundIndex + 1]]} 라운드입니다.${roundIndex === 2 ? " 이제 아무도 타지 않은 번호를 찾아야 합니다." : ""}` : "네 라운드를 모두 마쳤습니다."}>
    <button type="button" className={styles.next} onClick={() => dispatch({ type: "NEXT_ROUND", now: performance.now() })}>{roundIndex < 3 ? "다음 라운드" : "결과 보기"}</button>
  </GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!question) return null;
  const memorizing = phase === "MEMORIZE";
  const answering = phase === "ANSWERING";
  const review = phase === "FEEDBACK" && mode === "practice";
  const trial = review ? trials.at(-1) : null;
  const timedOut = phase === "FEEDBACK" && trials.at(-1)?.timedOut;
  const seconds = answering ? Math.ceil(remainingMs / 1000) : 0;
  return <section className={styles.surface} aria-label="약속 정하기 게임">
    <div className={styles.panel} ref={panelRef}>
      <header className={styles.header}>
        <span className={styles.number}>{mode === "practice" ? roundIndex + 1 : question.index + 1}</span><p>{round === "bus" ? "사람들이 타고 온 버스를 기억한 뒤 아무도 타지 않은 버스를 선택해 주세요." : `사람들이 공통적으로 선호하는 ${ROUND_LABELS[round]}${round === "weekday" ? "을" : "를"} 기억한 뒤 답을 선택해 주세요.`}</p>
        <span className={styles.remaining}>남은 문항 {mode === "practice" ? ROUNDS.length - roundIndex - 1 : QUESTIONS_PER_ROUND - question.index - 1}</span>
        <time className={styles.timer} data-active={answering} data-urgent={timedOut || (answering && seconds <= 1)} aria-label={answering ? `답변 남은 시간 ${seconds}초` : "답변 대기"}>{seconds}</time>
      </header>
      <div className={styles.progress} data-urgent={timedOut || (answering && seconds <= 1)} aria-hidden="true"><div style={{ width: timedOut ? "100%" : answering ? `${(1 - remainingMs / ANSWER_DURATION_MS) * 100}%` : "0%" }} /></div>
      <div className={styles.body}>
        {!(timedOut && mode === "real") ? <><h2 className={styles.prompt}>{memorizing ? question.people[personIndex].name : PROMPTS[round]}</h2>
        <Choices question={question} picks={memorizing ? question.people[personIndex].picks : undefined} answering={answering} answer={trial?.answer} selected={trial?.selected} onAnswer={(option) => dispatch({ type: "ANSWER", questionId: question.id, option, now: performance.now() })} /></> : null}
      </div>
      {review && trial ? <GamePracticeFeedback correct={trial.isCorrect} timedOut={trial.timedOut} onClose={nextQuestion} autoAdvance={false}>
        <p>정답: {round === "place" ? `${Math.floor(Number(trial.answer) / 4) + 1}행 ${Number(trial.answer) % 4 + 1}열` : trial.answer}{round === "bus" ? "번 버스" : ""}</p>
        <div className="mt-4 space-y-3 text-left text-sm">
          {question.people.map((person) => <p key={person.name}><strong>{person.name}</strong>: {person.picks.map((pick, i) => <span key={pick}>{i ? " · " : ""}<span className={pick === trial.answer ? "font-bold text-blue-600" : undefined}>{round === "place" ? `${Math.floor(Number(pick) / 4) + 1}행 ${Number(pick) % 4 + 1}열` : pick}</span></span>)}</p>)}
          <p>{round === "bus" ? "세 사람이 탄 번호를 모으면, 정답 번호는 그 안에 없습니다." : "첫 두 사람의 공통 항목을 남긴 뒤, 세 번째 사람도 고른 항목을 찾으세요."}</p>
        </div>
      </GamePracticeFeedback> : null}
    </div>
    {timedOut && mode === "real" ? <GameTimeoutNotice /> : null}
    <p className={styles.modeHelp}>라운드 {roundIndex + 1} / 4 · {ROUND_LABELS[round]} · {memorizing ? "순서대로 기억하세요" : round === "bus" ? "아무도 타지 않은 버스" : "세 사람 모두의 공통 선호"}</p>
    <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
  </section>;
}
