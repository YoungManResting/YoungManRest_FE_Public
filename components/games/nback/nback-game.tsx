"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { revealGamePanel } from "@/components/games/shared/game-panel-ref";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GamePracticeFeedback } from "@/components/games/shared/game-practice-feedback";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { ANSWER_LABEL, KEY_TO_ANSWER, PRIME_COUNTS, nbackTrialCount, STIMULUS_MS, createInitialNbackState, createNbackResult, createNbackSequence, nbackReducer, type NbackAnswer, type ShapeKind } from "@/lib/games/nback/nback-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/nback/nback-game.module.css";

function Shape({ kind }: { kind: ShapeKind }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor">{kind === "CIRCLE" ? <circle cx="50" cy="50" r="44" /> : kind === "DIAMOND" ? <path d="M50 2L98 50L50 98L2 50Z" /> : <path d="M4 4H50V50H4ZM50 50H96V96H50Z" />}</svg>;
}
export function NbackGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(nbackReducer, undefined, createInitialNbackState);
  const { phase, mode, round, sequence, index, runId, trials, startedAt, finishedAt } = state;
  const startRound = useCallback(() => dispatch({ type: "START_ROUND", sequence: createNbackSequence(round, mode), runId: crypto.randomUUID(), now: performance.now() }), [round, mode]);
  const tick = useCallback(() => { if (runId) dispatch({ type: "TICK", runId, index, now: performance.now() }); }, [runId, index]);
  const remainingMs = useRoundClock(state.deadline, tick);
  const answer = useCallback((value: NbackAnswer) => { if (runId) dispatch({ type: "ANSWER", runId, index, answer: value, now: performance.now() }); }, [runId, index]);
  useEffect(() => {
    if (phase !== "ANSWERING") return;
    const onKey = (event: KeyboardEvent) => {
      const value = KEY_TO_ANSWER[event.key];
      if (!value || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      event.preventDefault(); answer(value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answer]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null ? createNbackResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null, [phase, startedAt, finishedAt, mode, trials]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });
  if (phase === "INTRO") return <GameShell><GameIntro description={<>도형의 순서를 기억하면서 <strong>2번째 전 또는 3번째 전 도형</strong>과 비교하세요.</>}
    rules={[
      { text: "1라운드: 처음 두 도형은 기억만 하고, 세 번째 도형부터 2번째 전과 비교합니다." },
      { text: "2라운드: 처음 세 도형은 기억만 하고, 네 번째 도형부터 2번째 전·3번째 전과 비교합니다." },
      { text: "← 2번째 전과 같음 · → 3번째 전과 같음(2라운드) · 스페이스 다름. 다른 도형에도 반드시 응답하세요." },
      { text: "연습은 2·3번째 전을 비교하는 5문항입니다. 문항별 피드백을 닫거나 10초가 지나면 이어집니다." },
      { text: "실전은 23문항 + 24문항입니다. 도형당 3초이며 응답해도 3초 주기를 유지합니다. 실전에서는 이전 도형과 정오답을 숨깁니다." },
    ]} mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })} onStart={() => dispatch({ type: "START" })} /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={`${MODE_LABEL[mode]} · ${formatSeconds(result.durationMs)}`}
    metrics={[{ label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "시간 초과", value: `${result.detail.timeoutCount}문항` }]}
    breakdowns={[{ title: "라운드별 정확도", rows: result.detail.byRound.map(({ round: value, ...stat }) => ({ label: value === 1 ? "2-back" : "2·3-back", stat })) }, { title: "응답 유형별 정확도", rows: result.detail.byAnswer.map(({ answer: value, ...stat }) => ({ label: ANSWER_LABEL[value], stat })) }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (phase === "READY" || phase === "ROUND_END") return <GameShell><GameStageCard eyebrow={mode === "practice" ? "도형 순서 기억하기 연습" : `도형 순서 기억하기 · 라운드 ${round}`} title={phase === "ROUND_END" ? mode === "practice" ? "5문항의 연습을 마쳤습니다" : "라운드 종료" : round === 1 ? "2번째 전 도형과 비교" : "2번째·3번째 전 도형과 비교"} description={phase === "ROUND_END" ? "판단 정확도와 응답 기록을 확인하세요." : `처음 ${PRIME_COUNTS[round]}개 도형은 응답하지 말고 기억하세요.`}>
    {phase === "READY" ? <GameCountdown onFinish={startRound} /> : <button className={styles.next} onClick={() => dispatch({ type: "NEXT_ROUND", now: performance.now() })}>{round === 1 ? "다음 라운드" : "결과 보기"}</button>}
  </GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  const current = sequence[index];
  if (!current) return null;
  const prime = phase === "PRIME";
  const trial = phase === "ANSWERED" || phase === "FEEDBACK" ? trials.at(-1) : null;
  const options: NbackAnswer[] = round === 1 ? ["space", "left"] : ["space", "left", "right"];
  const urgent = !prime && remainingMs <= 1000;
  const number = index - PRIME_COUNTS[round] + 1;
  return <section className={styles.surface} aria-label="도형 순서 기억하기 게임"><div ref={revealGamePanel} className={styles.panel}>
    <header className={styles.header}><b>{prime ? "기억" : number}</b><p>화면에 제시되는 도형을 기억하고 키보드로 판단해 주세요.</p><span>남은 문항 {nbackTrialCount(mode, round) - Math.max(0, number)}</span><time data-urgent={urgent}>{prime ? "—" : phase === "FEEDBACK" ? 0 : Math.ceil(remainingMs / 1000)}</time></header>
    <div className={styles.progress} data-urgent={urgent} aria-hidden="true"><div style={{ width: prime ? "0%" : phase === "FEEDBACK" ? "100%" : `${(1 - remainingMs / STIMULUS_MS) * 100}%` }} /></div>
    <div className={styles.body}>
      <h2>{prime ? `도형을 순서대로 기억해 주세요. (${index + 1}/${PRIME_COUNTS[round]})` : <>화면에 제시되는 도형이<br />{round === 1 ? "두 번째 전 도형과 같은지" : "몇 번째 전 도형과 같은지"} <em>키보드</em>로 판단해 주세요.</>}</h2>
      <div className={styles.play}>
        <div className={styles.deck} key={`${runId}-${index}`} aria-label="현재 도형"><div><Shape kind={current} /></div></div>
        {!prime ? <div className={styles.choices}>{options.map((value) => <button key={value} type="button" disabled={phase !== "ANSWERING"} data-selected={trial?.selected === value} onClick={() => answer(value)}><kbd>{value === "space" ? "SPACE BAR" : value === "left" ? "←" : "→"}</kbd><span>{ANSWER_LABEL[value]}{round === 2 && value === "space" ? " (둘 다 아님)" : ""}</span></button>)}</div> : null}
        {mode === "practice" && !prime ? <aside className={styles.history} aria-label="제시된 도형 순서">{Array.from({ length: PRIME_COUNTS[round] }, (_, i) => PRIME_COUNTS[round] - i).map((offset) => <div key={offset}><Shape kind={sequence[index - offset]} /><span>{offset}번째 전 도형</span></div>)}</aside> : null}
      </div>
      <p className={styles.feedback} role="status">{trial && mode === "real" ? "응답 완료" : ""}</p>
    </div>
  </div>{phase === "FEEDBACK" && trial && runId ? <GamePracticeFeedback correct={trial.isCorrect} timedOut={trial.selected === null} onClose={() => dispatch({ type: "CLOSE_FEEDBACK", runId, index, now: performance.now() })}><p>정답: {ANSWER_LABEL[trial.expected]}</p></GamePracticeFeedback> : null}<p className={styles.help}>{mode === "practice" ? "연습 · 2·3번째 전 비교" : `라운드 ${round} / 2 · ${MODE_LABEL[mode]}`}</p><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></section>;
}
