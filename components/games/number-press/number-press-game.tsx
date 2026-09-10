"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { revealGamePanel } from "@/components/games/shared/game-panel-ref";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { createInitialNumberPressState, createNumberBoard, createNumberPressResult, numberPressReducer, numberRoundDuration, FAILURE_LABEL } from "@/lib/games/number-press/number-press-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/number-press/number-press-game.module.css";

export function NumberPressGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(numberPressReducer, undefined, createInitialNumberPressState);
  const { phase, mode, round, board, trials, roundEndsAt, startedAt, finishedAt } = state;
  const startRound = useCallback(() => dispatch({ type: "START_ROUND", board: createNumberBoard(round), now: performance.now() }), [round]);
  const finishRound = useCallback(() => dispatch({ type: "FINISH_ROUND", now: performance.now() }), []);
  const signal = useCallback(() => { if (board) dispatch({ type: "SIGNAL", boardId: board.id, now: performance.now() }); }, [board]);
  const clockMs = useRoundClock(roundEndsAt, finishRound);
  const remainingMs = state.pausedRemainingMs ?? clockMs;
  useRoundClock(state.signalAt, signal);
  const nextBoard = useCallback(() => {
    if (board) dispatch({ type: "NEXT_BOARD", boardId: board.id, board: createNumberBoard(round), now: performance.now() });
  }, [board, round]);
  useEffect(() => {
    if (phase !== "FEEDBACK" || mode === "practice") return;
    const timer = window.setTimeout(nextBoard, 250);
    return () => window.clearTimeout(timer);
  }, [phase, mode, nextBoard]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null
    ? createNumberPressResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null,
  [phase, startedAt, finishedAt, mode, trials]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });
  if (phase === "INTRO") return <GameShell><GameIntro
    description={<>신호를 기다렸다가 <strong>주어진 규칙대로 숫자를 빠르고 정확하게</strong> 누르세요.</>}
    rules={[
      { text: "연습은 활성 숫자 누르기와 규칙 숫자 누르기를 각각 30초씩 진행합니다. 실전 1라운드는 60초입니다." },
      { text: "실전 2라운드 120초: 매번 섞이는 숫자판에서 1~9를 순서대로 누릅니다. ‘2번 클릭’은 연속 두 번, ‘건너뛰기’는 누르지 않습니다." },
      { text: "준비 단계에서 누르거나 규칙을 틀리면 해당 문항은 즉시 오답으로 끝납니다." },
      { text: "연습은 응답 후 시간을 멈추고 실패 원인·내 입력·정답 순서를 보여줍니다. 확인 후 다음 문제로 이동하세요." },
    ]}
    mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })} onStart={() => dispatch({ type: "START" })}
  /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={`${MODE_LABEL[mode]} · ${formatSeconds(result.durationMs)}`} scoreLabel="문항 정확도"
    metrics={[{ label: "1라운드 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "2라운드 완수 시간", value: formatReactionTime(result.detail.round2CompletionTimeMs) }, { label: "신호 전 클릭", value: `${result.detail.earlyCount}회` }]}
    breakdowns={[{ title: "라운드별 정확도", rows: result.detail.byRound.map(({ round: value, ...stat }) => ({ label: `${value}라운드`, stat })) }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })}
  /></GameShell>;
  if (phase === "ROUND_INTRO" || phase === "ROUND_END") return <GameShell><GameStageCard eyebrow={`숫자 누르기 · 라운드 ${round}`} title={phase === "ROUND_END" ? "라운드 종료" : round === 1 ? "활성 숫자 누르기" : "규칙대로 1부터 9까지"} description={round === 1 ? "준비 신호를 기다렸다가 활성 숫자를 누르세요." : "두 번 클릭할 숫자와 건너뛸 숫자를 확인하세요."}>
    {phase === "ROUND_INTRO" ? <><GameCountdown onFinish={startRound} /><p className={styles.help}>제한 시간 {numberRoundDuration(mode, round) / 1000}초</p></>
      : <button className={styles.next} onClick={() => dispatch({ type: "NEXT_ROUND", now: performance.now() })}>{round === 1 ? "다음 라운드" : "결과 보기"}</button>}
  </GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!board) return null;
  const ready = phase === "READY";
  const feedback = phase === "FEEDBACK";
  const last = feedback ? trials.at(-1) : null;
  const review = mode === "practice" && last;
  const seconds = Math.ceil(remainingMs / 1000);
  const questionNumber = trials.filter((trial) => trial.round === round).length + (feedback ? 0 : 1);
  return <section className={styles.surface} aria-label="숫자 누르기 게임"><div ref={revealGamePanel} className={styles.panel}>
    <header className={styles.header}><b>{questionNumber}</b><p>신호가 제시되면 주어진 규칙에 맞게 숫자를 눌러 주세요.</p><time>{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</time></header>
    <div className={styles.body}>
      <h2>{review ? review.isCorrect ? "성공" : "실패" : ready ? "준비" : round === 1 ? <>활성화된 숫자를<br />최대한 빠르게 눌러 주세요!</> : "1부터 9까지 최대한 빠르게 눌러 주세요!"}</h2>
      <div className={styles.ruleArea}>{review ? <p className={styles.feedbackNotice} data-correct={review.isCorrect} role="status">{review.isCorrect ? "규칙에 맞게 눌렀습니다." : FAILURE_LABEL[review.reason!]}</p> : ready ? <p>신호가 제시되기 전 버튼을 누르면 오답으로 처리됩니다.<br />곧 응답 규칙이 제시됩니다.</p> : round === 2 ? <div className={styles.rules}><span>2번 클릭 {board.double.map((n) => <b key={n}>{n}</b>)}</span><span>건너뛰기 {board.skip.map((n) => <b key={n}>{n}</b>)}</span></div> : null}</div>
      <div className={styles.pad} data-ready={ready}>{board.cells.map((number) => <button key={number} type="button" aria-label={`숫자 ${number}`} disabled={feedback} data-active={!ready && round === 1 && last?.reason !== "early" && number === board.target} data-selected={feedback && last?.clicked.at(-1) === number} onClick={() => dispatch({ type: "PRESS", boardId: board.id, number, now: performance.now() })}>{number}</button>)}</div>
      {round === 2 ? <div className={styles.progress} aria-label={`현재 문항 ${state.cursor}회 입력`}><div style={{ width: `${state.cursor / board.sequence.length * 100}%` }} /></div> : null}
      {review ? <div className={styles.help}><p>내 입력: {review.clicked.join(" → ")}</p><p>정답 순서: {board.sequence.join(" → ")}</p>{round === 2 ? <p>두 번 클릭: {board.double.join(", ")} · 건너뛰기: {board.skip.join(", ")}</p> : null}<button className={styles.next} onClick={nextBoard}>다음 문제</button></div> : null}
      <p className={styles.feedback} role="status">{feedback && mode === "real" ? "응답 완료" : ""}</p>
    </div>
  </div><p className={styles.help}>{`라운드 ${round} / 2 · ${MODE_LABEL[mode]}`}</p><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></section>;
}
