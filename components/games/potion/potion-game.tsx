"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { revealGamePanel } from "@/components/games/shared/game-panel-ref";
import { GameTimeoutNotice } from "@/components/games/shared/game-timeout-notice";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { ANSWER_MS, COLORS, COLOR_LABELS, HERB_LABELS, createInitialPotionState, createPotionResult, createPotionSetup, potionQuestionCount, potionReducer, type PotionColor } from "@/lib/games/potion/potion-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/potion/potion-game.module.css";

function Herb({ kind }: { kind: number }) {
  return <svg viewBox="0 0 120 120" aria-hidden="true">
    {kind === 0 ? <g stroke="#71894c" strokeWidth="1.5" fill="#8da369"><path d="M49 106Q44 74 71 17" fill="none" />{Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${51 + i * 2} ${88 - i * 8}) rotate(${i * 3 - 12})`}><path d="M0 0Q-20 -4 -24 -20Q-7 -17 0 0M0 0Q20 -4 24 -20Q7 -17 0 0" />{[-1, 1].map((side) => <path key={side} d={`M${side * 5} -5L${side * 20} -6M${side * 10} -9L${side * 26} -12M${side * 14} -13L${side * 26} -18`} />)}</g>)}</g>
      : kind === 1 ? <g>{[-28, -12, 8, 27].map((angle, i) => <g key={angle} transform={`translate(${42 + i * 10} 99) rotate(${angle})`}><path d="M0 0Q-25 -31 0 -83Q26 -33 0 0" fill={i % 2 ? "#8aa15c" : "#728646"} /><path d="M0 0V-77M0 -25L-12 -45M0 -42L12 -58" stroke="#bdcd83" fill="none" /></g>)}</g>
      : kind === 2 ? <g transform="translate(60 62)">{[0, 60, 120, 180, 240, 300].map((angle, i) => <g key={angle} transform={`rotate(${angle})`}><path d="M0 4Q-29 -12 -9 -43Q25 -36 0 4" fill={i % 2 ? "#81984f" : "#a6b977"} /><path d="M0 4L-9 -39M-3 -12L-16 -21M-5 -22L6 -30" stroke="#c2d292" fill="none" /></g>)}<circle r="9" fill="#d6df9b" /></g>
      : <g strokeLinecap="round">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${48 + i * 3} 105Q${45 + i * 4} 68 ${28 + i * 8} ${12 + i % 3 * 9}`} stroke={i % 2 ? "#8f9e58" : "#6f8141"} strokeWidth={i % 3 + 1.5} fill="none" />)}</g>}
  </svg>;
}
function Bottle({ color }: { color: PotionColor }) {
  return <svg viewBox="0 0 180 160" aria-hidden="true"><g transform="rotate(-25 90 80)"><path d="M76 19H104V64Q137 75 130 113Q123 143 90 143Q57 143 50 113Q43 75 76 64Z" fill="#e5f4f6" stroke="#bddce1" strokeWidth="4" /><path d="M55 104Q73 91 93 102Q111 112 125 101Q129 135 90 138Q52 133 55 104" fill={color === "blue" ? "#5977d0" : "#d76873"} /><path d="M59 89Q65 72 80 71V33" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" /><rect x="77" y="9" width="26" height="15" rx="5" fill="#b6a779" /><rect x="72" y="23" width="36" height="10" rx="5" fill="#d2e9e9" /></g></svg>;
}
function combinationLabel(mask: number) { return HERB_LABELS.filter((_, i) => mask & (1 << i)).map((label) => label.replace(" 약초", "")).join(" + "); }
export function PotionGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(potionReducer, undefined, createInitialPotionState);
  const { phase, mode, setup, runId, index, deadline, trials, startedAt, finishedAt } = state;
  const questionCount = potionQuestionCount(mode);
  const start = useCallback(() => dispatch({ type: "START_ROUND", setup: createPotionSetup(Math.random, mode), runId: crypto.randomUUID(), now: performance.now() }), [mode]);
  const tick = useCallback(() => { if (runId) dispatch({ type: "TICK", runId, index, now: performance.now() }); }, [runId, index]);
  const remaining = useRoundClock(deadline, tick);
  const next = useCallback(() => { if (runId) dispatch({ type: "NEXT_QUESTION", runId, index, now: performance.now() }); }, [runId, index]);
  useEffect(() => {
    if (phase !== "FEEDBACK" || mode === "practice") return;
    const timer = window.setTimeout(next, 1200);
    return () => window.clearTimeout(timer);
  }, [phase, mode, next]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null ? createPotionResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null, [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });
  if (phase === "INTRO") return <GameShell><GameIntro description={<>제시된 약초의 <strong>전체 조합</strong>을 보고 파란약과 빨간약 중 제조될 가능성이 높은 색을 예측하세요.</>}
    rules={[{ text: "약초 4종의 포함·미포함 조합이 나타납니다. 재료를 고르는 것이 아니라 결과 색을 예측합니다." }, { text: "3초 안에 파란약 또는 빨간약을 클릭하세요. 선택 뒤 실제 제조 결과가 공개됩니다." }, { text: "같은 조합도 다른 결과가 나올 수 있습니다. 반복 결과를 통해 더 자주 만들어지는 색을 익히세요." }, { text: "연습은 10문항, 실전은 100문항입니다. 새 판에서는 규칙이 다시 배정되고, 실전에서는 일부 조합의 우세 결과가 도중에 바뀔 수 있습니다." }]}
    mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })} options={<p className={styles.help}>공식 내부 확률은 공개되지 않아 별도 연습 모델을 사용합니다. {mode === "practice" ? "연습에서는 세 조합을 3~4번씩 관찰합니다. 결과와 이전 기록을 확인한 뒤 다음 문제로 이동하세요." : "응답하면 실제 제조 결과를 확인할 수 있습니다."}</p>} onStart={() => dispatch({ type: "START" })} /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={`${MODE_LABEL[mode]} · ${formatSeconds(result.durationMs)}`} scoreLabel="예측 성공률"
    metrics={[{ label: "우세 색 선택률", value: result.detail.optimal.accuracy === null ? "—" : `${result.detail.optimal.accuracy}%` }, { label: "평균 선택 시간", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "시간 초과", value: `${result.detail.timeoutCount}문항` }]}
    breakdowns={[{ title: "관찰 경험별 예측 성공률", rows: [{ label: "이전 결과를 모르는 추측", stat: result.detail.byExposure.first }, { label: "결과를 관찰한 뒤의 예측", stat: result.detail.byExposure.repeated }] }, { title: "전반·후반 예측 성공률", rows: result.detail.byHalf.map((stat, i) => ({ label: `${i === 0 ? "전반" : "후반"} ${questionCount / 2}문항`, stat })) }, { title: "조합별 우세 색 선택률", rows: result.detail.byCombination.filter((stat) => stat.total > 0).map(({ mask, ...stat }) => ({ label: combinationLabel(mask), stat })) }]}
    note={<p className={styles.help}>예측 성공률은 실제 제조 색, 우세 색 선택률은 이 연습 모델에서 확률이 높은 색을 기준으로 합니다. 둘 다 시간 초과를 포함한 전체 문항 기준이며 공식 역량 점수가 아닙니다.</p>}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (phase === "READY") return <GameShell><GameStageCard eyebrow="마법약 만들기" title="약초 조합의 결과를 탐색하세요" description="매번 3초 안에 예측하고 제조 결과를 기억하세요."><GameCountdown onFinish={start} /></GameStageCard></GameShell>;
  if (phase === "COMPLETE") return <GameShell><GameStageCard eyebrow="마법약 만들기 종료" title={`${questionCount}번의 예측을 마쳤습니다`} description="예측 성공률과 조합별 학습 기록을 확인하세요."><button className={styles.next} onClick={() => dispatch({ type: "SHOW_RESULT" })}>결과 보기</button></GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!setup || !runId) return null;
  const question = setup.questions[index];
  const answering = phase === "ANSWERING";
  const last = phase === "FEEDBACK" ? trials.at(-1) : null;
  const previous = mode === "practice" ? trials.filter((t) => t.index < index && t.mask === question.mask && t.actualOutcome !== null) : [];
  return <section className={styles.surface} aria-label="마법약 만들기 게임"><div ref={revealGamePanel} className={styles.panel}>
    <header className={styles.header}><span>{index + 1}</span><p>제시되는 재료의 조합으로 어떤 마법약이 제조될지 예측해 보세요.</p><small>남은 문항 {questionCount - index - 1}</small><time data-urgent={last?.timedOut || (answering && remaining <= 1000)}>{answering ? Math.ceil(remaining / 1000) : 0}</time></header>
    <div className={styles.progress} aria-hidden="true"><div data-urgent={remaining <= 1000} style={{ width: answering ? `${(1 - remaining / ANSWER_MS) * 100}%` : "0%" }} /></div>
    <div className={styles.body}><div className={styles.stage}>
      {last?.actualOutcome ? <div className={styles.outcome} role="status" data-correct={last.isCorrect}><div className={styles.bottle}><Bottle color={last.actualOutcome} /></div><h2>{last.isCorrect ? "예측 성공" : "예측 실패"}</h2><p>{COLOR_LABELS[last.actualOutcome]}이 제조되었습니다.</p></div>
        : <div className={styles.herbs} aria-label="이번 약초 조합">{question.herbOrder.map((herb) => { const present = Boolean(question.mask & (1 << herb)); return <div key={herb} className={styles.card} data-present={present} aria-label={present ? HERB_LABELS[herb] : "빈 재료 슬롯"}>{present ? <Herb kind={herb} /> : <svg viewBox="0 0 240 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 104Q60 60 125 108T240 108V160H0Z" fill="#babdc4" /><path d="M0 124Q70 148 131 115T240 120V160H0Z" fill="#c6c9cf" /></svg>}</div>; })}</div>}
    </div><div className={styles.options}>{COLORS.map((color) => <button key={color} type="button" data-color={color} data-selected={last?.selected === color} disabled={!answering} onClick={() => dispatch({ type: "ANSWER", runId, index, color, now: performance.now() })}>{COLOR_LABELS[color]}</button>)}</div>
    {mode === "practice" && last ? <div className={styles.help}>{last.timedOut ? <p role="status">시간이 초과되어 제조 결과를 관찰하지 못했습니다. 다음에는 3초 안에 색을 선택하세요.</p> : null}<p>이번 조합: {combinationLabel(question.mask)}</p><p>한 번의 다른 결과만으로 규칙이 바뀌었다고 판단하지 말고, 누적된 결과를 비교하세요.</p><button className={styles.next} onClick={next}>다음 문제</button></div> : null}</div>
  </div>{last?.timedOut && mode === "real" ? <GameTimeoutNotice>제한 시간이 지나 응답이 저장되지 않았습니다.<br />제한 시간 내 ‘파란약’ 또는 ‘빨간약’ 버튼을 클릭해 주세요.</GameTimeoutNotice> : null}<p className={styles.help}>{mode === "practice" ? previous.length ? `같은 조합의 이전 결과: 파란약 ${previous.filter((t) => t.actualOutcome === "blue").length}회 · 빨간약 ${previous.filter((t) => t.actualOutcome === "red").length}회` : "이 조합의 제조 결과를 아직 관찰하지 않았습니다." : "실전 · 재료 각각이 아닌 전체 조합을 기억하세요."}</p><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></section>;
}
