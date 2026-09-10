"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { GameTimeoutNotice } from "@/components/games/shared/game-timeout-notice";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { ANSWER_MS, countQuestionCount, countCompareReducer, createCountQuestion, createCountResult, createInitialCountState, type CountTrial, type WordCloud } from "@/lib/games/count-compare/count-compare-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/count-compare/count-compare-game.module.css";

function Cloud({ cloud }: { cloud: WordCloud }) {
  return <svg viewBox="0 0 480 380" aria-hidden="true">{cloud.positions.map((position, i) => <text key={i} x={position.x} y={position.y} fontSize={position.size} textAnchor="middle" dominantBaseline="central">{cloud.word}</text>)}</svg>;
}
function Feedback({ trial, onClose }: { trial: CountTrial; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={styles.feedback} aria-labelledby="count-feedback" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <p>연습 피드백</p><div className={styles.mark} data-correct={trial.isCorrect} aria-hidden="true">{trial.isCorrect ? "✓" : "×"}</div><h2 id="count-feedback">{trial.timedOut ? "시간이 초과되었습니다." : trial.isCorrect ? "정답입니다." : "오답입니다."}</h2>
    <p>{trial.leftWord} {trial.leftCount}개 · {trial.rightWord} {trial.rightCount}개</p><p><strong>{trial.answer}</strong>이 {trial.difference}개 더 많았습니다.</p><p className={styles.help}>10초 후 자동으로 이어집니다.</p><button autoFocus className={styles.next} onClick={onClose}>닫기</button>
  </dialog>;
}
export function CountCompareGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(countCompareReducer, undefined, createInitialCountState);
  const panelRef = useRef<HTMLDivElement>(null);
  const { phase, mode, question, deadline, trials, startedAt, finishedAt } = state;
  const questionCount = countQuestionCount(mode);
  const start = useCallback(() => dispatch({ type: "START_ROUND", question: createCountQuestion(0, mode), now: performance.now() }), [mode]);
  const tick = useCallback(() => { if (question) dispatch({ type: "TICK", questionId: question.id, phase, now: performance.now() }); }, [question, phase]);
  const remaining = useRoundClock(deadline, tick);
  useEffect(() => {
    if (question) panelRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [question]);
  const next = useCallback(() => {
    if (question) dispatch({ type: "NEXT_QUESTION", questionId: question.id, question: createCountQuestion(question.index + 1, mode), now: performance.now() });
  }, [question, mode]);
  useEffect(() => {
    if (phase !== "FEEDBACK") return;
    const timer = window.setTimeout(next, mode === "practice" ? 10_000 : trials.at(-1)?.timedOut ? 1500 : 250);
    return () => window.clearTimeout(timer);
  }, [phase, mode, next, trials]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null ? createCountResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null, [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });
  if (phase === "INTRO") return <GameShell><GameIntro description={<>잠깐 나타나는 두 단어의 개수를 비교하고, <strong>더 많았던 단어</strong>를 고르세요.</>}
    rules={[{ text: "서로 다른 크기의 단어가 화면 왼쪽과 오른쪽에 1초 동안 나타납니다." }, { text: "단어들이 사라진 뒤 3초 안에 개수가 더 많았던 단어를 클릭하세요." }, { text: "단어의 의미나 글자 크기가 아니라 실제 개수를 비교합니다. 선택지 순서는 바뀔 수 있습니다." }, { text: "연습은 4문항, 실전은 46문항입니다. 실전에서는 뒤로 갈수록 단어가 많아지고 개수 차이가 작아집니다." }]}
    mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })} options={<p className={styles.help}>{mode === "practice" ? "연습: 정답과 실제 개수를 확인한 뒤 이어집니다." : "실전: 정답과 실제 개수를 공개하지 않고 자동 진행합니다."}</p>} onStart={() => dispatch({ type: "START" })} /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={`${MODE_LABEL[mode]} · ${formatSeconds(result.durationMs)}`}
    metrics={[{ label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "시간 초과", value: `${result.detail.timeoutCount}문항` }, { label: "최고 연속 정답", value: `${result.bestStreak}문항` }]}
    breakdowns={[{ title: "개수 차이별 정확도", rows: [{ label: "1~2개 차이", stat: result.detail.byDifference.close }, { label: "3~4개 차이", stat: result.detail.byDifference.medium }, { label: "5개 이상 차이", stat: result.detail.byDifference.wide }] }, { title: "전반·후반 정확도", rows: result.detail.byHalf.map((stat, i) => ({ label: `${i === 0 ? "전반" : "후반"} ${questionCount / 2}문항`, stat })) }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (phase === "READY") return <GameShell><GameStageCard eyebrow="개수 비교" title="더 많았던 단어를 고르세요" description="1초 동안 단어를 확인하고, 사라진 뒤 3초 안에 답합니다."><GameCountdown onFinish={start} /></GameStageCard></GameShell>;
  if (phase === "COMPLETE") return <GameShell><GameStageCard eyebrow="개수 비교 종료" title={`${questionCount}문항을 모두 마쳤습니다`} description="개수 차이별 정확도와 반응 속도를 확인하세요."><button className={styles.next} onClick={() => dispatch({ type: "SHOW_RESULT" })}>결과 보기</button></GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!question) return null;
  const showing = phase === "SHOWING";
  const answering = phase === "ANSWERING";
  const last = trials.at(-1);
  const timedOut = phase === "FEEDBACK" && last?.timedOut;
  return <section className={styles.surface} aria-label="개수 비교 게임"><div ref={panelRef} className={styles.panel}>
    <header className={styles.header}><span>{question.index + 1}</span><p>어떤 단어의 개수가 더 많았는지 선택해 주세요.</p><small>남은 문항 {questionCount - question.index - 1}</small><time data-urgent={timedOut || (answering && remaining <= 1000)}>{answering ? Math.ceil(remaining / 1000) : 0}</time></header>
    <div className={styles.progress} aria-hidden="true"><div data-urgent={timedOut || remaining <= 1000} style={{ width: timedOut ? "100%" : answering ? `${(1 - remaining / ANSWER_MS) * 100}%` : "0%" }} /></div>
    <div className={styles.body}>{showing ? <div className={styles.clouds} role="img" aria-label="왼쪽과 오른쪽에 잠깐 제시되는 단어의 개수를 비교하세요"><Cloud cloud={question.left} /><Cloud cloud={question.right} /></div>
      : <><h2>어떤 단어의 개수가 더 많았는지 선택해 주세요.</h2><div className={styles.options}>{question.options.map((word) => <button key={word} type="button" disabled={!answering} data-selected={phase === "FEEDBACK" && last?.selected === word} onClick={() => dispatch({ type: "ANSWER", questionId: question.id, word, now: performance.now() })}>{word}</button>)}</div></>}
    </div>
  </div>{phase === "FEEDBACK" && mode === "practice" && last ? <Feedback trial={last} onClose={next} /> : null}{phase === "FEEDBACK" && mode === "real" && last?.timedOut ? <GameTimeoutNotice /> : null}<p className={styles.help}>{MODE_LABEL[mode]} · {showing ? "1초 동안 개수를 비교하세요" : "글자 크기나 의미가 아닌 개수를 판단하세요"}</p><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></section>;
}
