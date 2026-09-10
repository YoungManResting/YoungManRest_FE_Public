"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { revealGamePanel } from "@/components/games/shared/game-panel-ref";
import { GameTimeoutNotice } from "@/components/games/shared/game-timeout-notice";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { ANSWER_MS, CONFIDENCE_LABELS, GRID_SIZE, catQuestionCount, catChaseReducer, createCatQuestion, createCatResult, createInitialCatState, type Confidence, type CatQuestion, type CatTrial } from "@/lib/games/cat-chase/cat-chase-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/cat-chase/cat-chase-game.module.css";

function Animal({ mouse = false }: { mouse?: boolean }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    {mouse ? <><circle cx="25" cy="29" r="20" fill="#a5a0aa" /><circle cx="75" cy="29" r="20" fill="#a5a0aa" /><circle cx="25" cy="29" r="12" fill="#e8bbca" /><circle cx="75" cy="29" r="12" fill="#e8bbca" /><path d="M18 50Q16 23 50 27Q84 23 82 50L61 84Q50 97 39 84Z" fill="#bdb8c3" /></>
      : <><path d="M15 45L11 7Q31 8 39 25H61Q69 8 89 7L85 45" fill="#a88348" stroke="#71532f" strokeWidth="3" /><path d="M18 17L23 38L35 28ZM82 17L77 38L65 28Z" fill="#dfa5a3" /><ellipse cx="50" cy="57" rx="40" ry="34" fill="#b39458" /><path d="M48 37L39 64Q18 64 19 74Q50 104 81 74Q82 64 61 64L52 37Z" fill="#fff0ca" /><path d="M37 26L42 43M50 25V39M63 26L58 43" stroke="#735b34" strokeWidth="4" /></>}
    <ellipse cx="33" cy="53" rx="6" ry="8" fill={mouse ? "#27252d" : "#f7dc60"} /><ellipse cx="67" cy="53" rx="6" ry="8" fill={mouse ? "#27252d" : "#f7dc60"} />
    <path d="M33 49V57M67 49V57" stroke="#27252d" strokeWidth="3" /><path d="M45 69Q50 65 55 69L50 74Z" fill="#825458" /><path d="M50 74V79M50 79Q43 84 38 78M50 79Q57 84 62 78M31 70L7 66M31 76L8 79M69 70L93 66M69 76L92 79" fill="none" stroke="#665454" strokeWidth="1.8" strokeLinecap="round" />
  </svg>;
}

function PracticeFeedback({ question, trials, onClose }: { question: CatQuestion; trials: CatTrial[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={styles.feedback} aria-labelledby="cat-feedback" onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <p>연습 피드백</p><h2 id="cat-feedback">두 고양이의 위치를 확인하세요</h2>
    <div className={styles.reviewGrid} aria-label="원래 생쥐 위치와 빨간색·파란색 목표 위치">
      {Array.from({ length: GRID_SIZE ** 2 }, (_, i) => <div key={i} data-color={question.targets.red === i ? "red" : question.targets.blue === i ? "blue" : undefined} aria-label={`${Math.floor(i / GRID_SIZE) + 1}행 ${i % GRID_SIZE + 1}열: ${question.mice.includes(i) ? "생쥐 있음" : "생쥐 없음"}${question.targets.red === i ? ", 빨간 목표" : question.targets.blue === i ? ", 파란 목표" : ""}`}>{question.mice.includes(i) ? <Animal mouse /> : null}</div>)}
    </div>
    {trials.map((trial) => <p key={trial.color}>{trial.color === "red" ? "빨간" : "파란"} 칸: {trial.found ? "찾았다" : "놓쳤다"} · {trial.timedOut ? "시간 초과" : trial.isCorrect ? "정답" : "오답"}{trial.confidence ? ` · 내 확신: ${CONFIDENCE_LABELS[trial.confidence]}` : ""}</p>)}
    <p className={styles.help}>생쥐가 있던 칸에 목표 고양이가 나타나면 ‘찾았다’입니다.</p><button autoFocus className={styles.next} onClick={onClose}>다음 문제</button>
  </dialog>;
}

export function CatChaseGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(catChaseReducer, undefined, createInitialCatState);
  const { phase, mode, question, color, deadline, trials, startedAt, finishedAt } = state;
  const start = useCallback(() => dispatch({ type: "START_ROUND", question: createCatQuestion(0, mode), now: performance.now() }), [mode]);
  const tick = useCallback(() => { if (question) dispatch({ type: "TICK", questionId: question.id, phase, color, now: performance.now() }); }, [question, phase, color]);
  const remaining = useRoundClock(deadline, tick);
  const next = useCallback(() => { if (question) dispatch({ type: "CONTINUE", questionId: question.id, color, question: createCatQuestion(question.index + 1, mode), now: performance.now() }); }, [question, color, mode]);
  useEffect(() => {
    if (phase !== "FEEDBACK" || (mode === "practice" && color === "blue")) return;
    const timer = window.setTimeout(next, mode === "practice" ? 250 : trials.at(-1)?.timedOut ? 1500 : 250);
    return () => window.clearTimeout(timer);
  }, [phase, mode, color, next, trials]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null ? createCatResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null, [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });
  if (phase === "INTRO") return <GameShell><GameIntro description={<>생쥐 무리의 위치를 기억하고, 두 고양이가 생쥐를 찾았는지 <strong>판단과 확신도를 함께</strong> 응답하세요.</>}
    rules={[{ text: "6×6 격자에 생쥐 무리가 1초 동안 나타나고, 같은 수의 고양이 무리로 바뀝니다." }, { text: "빨간 칸과 파란 칸의 고양이가 생쥐가 있던 위치에 등장했는지 기억하세요." }, { text: "격자가 사라지면 빨간색 → 파란색 순서로 각각 3초 안에 답합니다." }, { text: "놓쳤다/찾았다 중 하나를 고르고, 확신하는 정도를 4단계로 표시하세요. 연습은 3문항·6번 판단, 실전은 20문항·40번 판단합니다." }]}
    mode={mode} onModeChange={(value) => dispatch({ type: "SELECT_MODE", mode: value })} options={<p className={styles.help}>{mode === "practice" ? "연습: 생쥐 수가 늘어나는 세 배치를 경험합니다. 두 색에 모두 답한 뒤 원래 위치와 판단을 함께 복기합니다." : "실전: 정답 공개 없이 자동으로 진행합니다."}</p>} onStart={() => dispatch({ type: "START" })} /></GameShell>;
  if (result) return <GameShell><GameResultPanel result={result} summary={`${MODE_LABEL[mode]} · ${formatSeconds(result.durationMs)}`}
    metrics={[{ label: "평균 반응 속도", value: formatReactionTime(result.averageReactionTimeMs) }, { label: "시간 초과", value: `${result.detail.timeoutCount}회` }, { label: "확신도별 정확도 차이", value: result.detail.confidenceAccuracyGap === null ? "표본 부족" : `${result.detail.confidenceAccuracyGap}%p` }]}
    breakdowns={[{ title: "고양이별 정확도", rows: result.detail.byColor.map(({ color: c, ...stat }) => ({ label: c === "red" ? "빨간 칸" : "파란 칸", stat })) }, { title: "확신도별 정확도 (연습 참고용)", rows: [{ label: "확실하다 · 매우 확실하다", stat: result.detail.confident }, { label: "불확실하다 · 조금 확실하다", stat: result.detail.uncertain }] }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })} /><p className={styles.help}>확신도별 정확도 차이는 두 그룹에 각각 2회 이상 응답했을 때만 표시합니다. 공식 역량 점수가 아닌 연습 기록입니다.</p></GameShell>;
  if (phase === "READY") return <GameShell><GameStageCard eyebrow="고양이 술래잡기" title="생쥐가 있던 위치를 기억하세요" description="고양이 무리가 나오면 빨간 칸과 파란 칸부터 확인하세요."><GameCountdown onFinish={start} /></GameStageCard></GameShell>;
  if (phase === "COMPLETE") return <GameShell><GameStageCard eyebrow="고양이 술래잡기 종료" title={`${catQuestionCount(mode) * 2}번의 판단을 마쳤습니다`} description="판단 정확도와 확신도별 기록을 확인하세요."><button className={styles.next} onClick={() => dispatch({ type: "SHOW_RESULT" })}>결과 보기</button></GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!question) return null;
  const grid = phase === "MICE" || phase === "CATS";
  const answering = phase === "ANSWERING";
  const last = trials.at(-1);
  const timedOut = phase === "FEEDBACK" && last?.timedOut;
  const review = phase === "FEEDBACK" && mode === "practice" && color === "blue";
  const colorLabel = color === "red" ? "빨간" : "파란";
  return <section className={styles.surface} aria-label="고양이 술래잡기 게임">
    <div ref={revealGamePanel} className={styles.panel}>
      <header className={styles.header}><span>{question.index + 1}</span><p>생쥐 무리가 등장하는 위치를 기억하여 빨간 칸과 파란 칸의 고양이가 각각 생쥐를 찾았는지 판단해 주세요.</p><small>남은 문항 {catQuestionCount(mode) - question.index - 1}</small><time data-urgent={timedOut || (answering && remaining <= 1000)}>{answering ? Math.ceil(remaining / 1000) : 0}</time></header>
      <div className={styles.progress} aria-hidden="true"><div data-urgent={timedOut || remaining <= 1000} style={{ width: timedOut ? "100%" : answering ? `${(1 - remaining / ANSWER_MS) * 100}%` : "0%" }} /></div>
      <div className={styles.body}>
        <h2>{phase === "MICE" ? "생쥐들이 숨습니다." : phase === "CATS" ? "고양이들이 찾습니다." : `${colorLabel} 칸의 고양이는 생쥐를 찾았을까요?`}</h2>
        {grid ? <div className={styles.grid} aria-label={phase === "MICE" ? "생쥐 위치" : "고양이 위치"}>
          {Array.from({ length: GRID_SIZE ** 2 }, (_, i) => <div key={i} className={styles.cell} data-color={phase === "CATS" ? question.targets.red === i ? "red" : question.targets.blue === i ? "blue" : undefined : undefined} aria-label={`${Math.floor(i / GRID_SIZE) + 1}행 ${i % GRID_SIZE + 1}열${(phase === "MICE" ? question.mice : question.cats).includes(i) ? phase === "MICE" ? " 생쥐" : question.targets.red === i ? " 빨간 고양이" : question.targets.blue === i ? " 파란 고양이" : " 고양이" : ""}`}>
            {(phase === "MICE" ? question.mice : question.cats).includes(i) ? <Animal mouse={phase === "MICE"} /> : null}
          </div>)}
        </div> : <><p className={styles.subtitle}>정답이라 생각하는 방향으로 확신하는 만큼 표시해 주세요.</p><div className={styles.target} data-color={color}><Animal /></div>
          <div className={styles.answers}>{[false, true].map((found) => <div key={String(found)} className={styles.group}><h3>{found ? "찾았다 →" : "← 놓쳤다"}</h3><div className={styles.scale}>
            {(found ? [1, 2, 3, 4] as const : [4, 3, 2, 1] as const).map((confidence: Confidence) => <button key={confidence} type="button" disabled={!answering} aria-label={`${colorLabel} 칸 ${found ? "찾았다" : "놓쳤다"} · ${CONFIDENCE_LABELS[confidence]}`} data-selected={phase === "FEEDBACK" && last?.selected === found && last.confidence === confidence} onClick={() => dispatch({ type: "ANSWER", questionId: question.id, color, selected: found, confidence, now: performance.now() })}><span className={styles.ring} data-confidence={confidence} /><span>{CONFIDENCE_LABELS[confidence]}</span></button>)}
          </div></div>)}</div></>}
      </div>
    </div>
    {review ? <PracticeFeedback question={question} trials={trials.filter((trial) => trial.questionId === question.id)} onClose={next} /> : null}
    {phase === "FEEDBACK" && mode === "real" && last?.timedOut ? <GameTimeoutNotice /> : null}
    <p className={styles.help}>{MODE_LABEL[mode]} · {question.mice.length}마리 · 빨간색 → 파란색 순서로 판단하세요.</p><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
  </section>;
}
