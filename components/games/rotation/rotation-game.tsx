"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import {
  CLICK_LIMIT, STEP_LIMIT, OPERATIONS, OPERATION_LABELS, applySequence,
  createInitialRotationState, createRotationQuestion, createRotationResult, rotationReducer, shortestSolution,
  type Operation, type Orientation, type SymbolShape,
} from "@/lib/games/rotation/rotation-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";
import styles from "@/components/games/rotation/rotation-game.module.css";

function OperationIcon({ operation }: { operation: Operation }) {
  const rotate = operation === "LEFT" || operation === "RIGHT";
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      {rotate ? <>
        <circle cx="40" cy="40" r="29" fill="none" stroke="#a5edbd" strokeWidth="4" />
        <g transform={operation === "LEFT" ? "translate(80 0) scale(-1 1)" : undefined}>
          <path d="M40 11 A29 29 0 0 1 61 20 M61 12 V21 H52" fill="none" stroke="#17bb4a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <circle cx="40" cy="40" r="13" fill="#a5edbd" />
        <text x="40" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#30bd55">45°</text>
      </> : <g transform={operation === "VERTICAL" ? "rotate(90 40 40)" : undefined}>
        <path d="M40 13 V67" stroke="#44c661" strokeWidth="2.5" strokeDasharray="5 4" />
        <circle cx="24" cy="40" r="9" fill="#b4f0c8" /><path d="M24 31 A9 9 0 0 0 24 49 Z" fill="#00b83a" />
        <circle cx="56" cy="40" r="9" fill="#b4f0c8" /><path d="M56 31 A9 9 0 0 1 56 49 Z" fill="#00b83a" />
      </g>}
    </svg>
  );
}

function ShapeFigure({ shape, orientation, label }: { shape: SymbolShape; orientation: Orientation; label: string }) {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label} className={styles.shape}>
      <g transform={`translate(100 100) rotate(${orientation.turns * 45}) scale(${orientation.mirrored ? -1 : 1} 1)`}>
        {shape.kind === "letter"
          ? <text x="0" y="0" dy=".35em" textAnchor="middle" fill="#000" fontFamily="Arial, sans-serif" fontSize="112" fontWeight="700">{shape.letter}</text>
          : <>
            <rect x="-56" y="-56" width="112" height="112" fill="white" stroke="#111" strokeWidth="1.5" />
            {Array.from({ length: 16 }, (_, index) => <rect key={index} x={-56 + index % 4 * 28} y={-56 + Math.floor(index / 4) * 28} width="28" height="28" fill={shape.cells.includes(index) ? "#000" : "#fff"} stroke="#111" strokeWidth="1" />)}
          </>}
      </g>
    </svg>
  );
}

export function RotationGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(rotationReducer, undefined, createInitialRotationState);
  const { phase, mode, round, question, steps, clicks, trials, roundEndsAt, startedAt, finishedAt } = state;
  const startRound = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "START_ROUND", question: createRotationQuestion(round, now), now });
  }, [round]);
  const expire = useCallback(() => dispatch({ type: "EXPIRE", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, expire);
  const nextQuestion = useCallback(() => {
    const now = performance.now();
    dispatch({ type: "NEXT_QUESTION", question: createRotationQuestion(round, now, trials.length), now });
  }, [round, trials.length]);
  useEffect(() => {
    if (phase !== "FEEDBACK" || mode !== "real") return;
    const timer = window.setTimeout(nextQuestion, 180);
    return () => window.clearTimeout(timer);
  }, [phase, mode, nextQuestion]);
  const result = useMemo(() => phase === "RESULT" && startedAt !== null && finishedAt !== null
    ? createRotationResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) }) : null,
  [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") return <GameShell>
    <GameIntro
      description={<>왼쪽의 글자나 도형을 오른쪽 목표 모양으로 만드는 <strong className="font-semibold text-[#191f28]">회전·반전 순서</strong>를 입력하세요.</>}
      rules={[
        { text: "왼쪽·오른쪽 45° 회전, 좌우반전, 상하반전 버튼으로 최대 8단계의 과정을 만드세요." },
        { text: "버튼을 눌러도 도형은 움직이지 않습니다. 머릿속으로 변화를 따라가며 순서를 입력하세요." },
        { text: "문항마다 클릭은 20회입니다. 하나 지움·전체 초기화도 각각 1회를 사용하며, 사용한 클릭은 복구되지 않습니다." },
        { text: "답안 제출을 눌러 답을 확정하세요. 1라운드는 알파벳, 2라운드는 격자 도형이며 각 3분 동안 최대한 많은 문제를 풉니다." },
      ]}
      mode={mode} onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
      modeDescription={mode === "practice" ? "제출 후 타이머를 멈추고 내 답안의 결과와 가장 짧은 정답 순서를 확인합니다." : "정답 안내 없이 다음 문항으로 이동하며, 라운드 타이머가 계속 흐릅니다."}
      onStart={() => dispatch({ type: "START" })}
    />
  </GameShell>;

  if (result) return <GameShell><GameResultPanel
    result={result} scoreLabel="변환 순서 정답률" summary={[MODE_LABEL[mode], formatSeconds(result.durationMs)].join(" · ")}
    metrics={[
      { label: "평균 풀이 시간", value: formatReactionTime(result.averageReactionTimeMs) },
      { label: "평균 클릭", value: result.detail.averageClicks === null ? "—" : `${result.detail.averageClicks}회` },
      { label: "시간 초과", value: `${result.detail.timeoutCount}문항` },
      { label: "최고 연속 정답", value: `${result.bestStreak}문항` },
    ]}
    breakdowns={[{ title: "라운드별 정답률", rows: result.detail.byRound.map(({ round: value, ...stat }) => ({ label: value === 1 ? "알파벳" : "격자 도형", stat })) }]}
    saveStatus={saveStatus} localHistory={localHistory} isLoggedIn={isLoggedIn} onRestart={() => dispatch({ type: "RESET" })}
  /></GameShell>;

  if (phase === "READY") return <GameShell><GameStageCard eyebrow={`도형 회전하기 · 라운드 ${round}`} title={round === 1 ? "알파벳 회전하기" : "도형 회전하기"} description="3분 동안 목표 모양으로 만드는 과정을 입력하고 제출하세요."><GameCountdown onFinish={startRound} /></GameStageCard></GameShell>;
  if (phase === "ROUND_END") return <GameShell><GameStageCard eyebrow={`라운드 ${round} 종료`} title="제한 시간이 끝났습니다" description={round === 1 ? "다음 라운드에는 격자 도형이 나옵니다." : "두 라운드를 모두 마쳤습니다."}>
    <button className={styles.submit} type="button" onClick={() => dispatch({ type: "NEXT_ROUND", now: performance.now() })}>{round === 1 ? "2라운드 시작" : "결과 보기"}</button>
  </GameStageCard><GameQuitButton onQuit={() => dispatch({ type: "RESET" })} /></GameShell>;
  if (!question) return null;
  const feedback = phase === "FEEDBACK";
  const review = feedback && mode === "practice";
  const locked = phase !== "ANSWERING" || clicks >= CLICK_LIMIT;
  const seconds = Math.ceil((review ? state.pausedRemainingMs : remainingMs) / 1000);
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const roundTrials = trials.filter((trial) => trial.round === round);
  return <section className={styles.surface} aria-label="도형 회전하기 게임">
    <div className={styles.panel}>
      <header className={styles.header}>
        <span className={styles.number} aria-label="문제 번호">{roundTrials.length + (feedback ? 0 : 1)}</span>
        <p>주어지는 글자나 도형을 목표하는 모양으로 만들어 주세요.</p>
        <time className={styles.timer} data-urgent={seconds <= 10} aria-label={`남은 시간 ${seconds}초`}>{time}</time>
      </header>
      <div className={styles.body}>
        <div className={styles.workspace}>
          <div className={styles.comparison}>
            <div className={styles.before}><ShapeFigure shape={question.shape} orientation={question.before} label="전: 기준 모양" /><span>전</span></div>
            <svg className={styles.arrow} viewBox="0 0 56 56" aria-hidden="true"><path d="M4 20 H29 L20 7 H36 L52 28 L36 49 H20 L29 36 H4 Z" fill="#6cda81" /></svg>
            <div className={styles.after}><ShapeFigure shape={question.shape} orientation={question.target} label="후: 목표 모양" /><span>후</span></div>
          </div>
          <div className={styles.controls}>
            <div className={styles.operations}>{OPERATIONS.map((operation) => <button key={operation} type="button" disabled={locked || steps.length >= STEP_LIMIT} onClick={() => dispatch({ type: "OPERATE", operation, now: performance.now() })}><OperationIcon operation={operation} /><span>{OPERATION_LABELS[operation]}</span></button>)}</div>
            <div className={styles.answerArea}>
              <ol className={styles.sequence} aria-label="입력한 변환 순서">{Array.from({ length: STEP_LIMIT }, (_, index) => <li key={index} aria-label={`${index + 1}단계: ${steps[index] ? OPERATION_LABELS[steps[index]] : "비어 있음"}`}>
                {steps[index] ? <><OperationIcon operation={steps[index]} /><span>{OPERATION_LABELS[steps[index]]}</span></> : <b aria-hidden="true">{index + 1}</b>}
              </li>)}</ol>
              <div className={styles.counter}>
                <p>남은 클릭 횟수</p><strong aria-live="polite">{CLICK_LIMIT - clicks}</strong>
                <button type="button" disabled={locked || !steps.length} onClick={() => dispatch({ type: "UNDO", now: performance.now() })}>하나 지움</button>
                <button type="button" disabled={locked || !steps.length} onClick={() => dispatch({ type: "CLEAR", now: performance.now() })}>전체 초기화</button>
              </div>
            </div>
          </div>
        </div>
        {review ? <div className={styles.review} role="status">
          <div><ShapeFigure shape={question.shape} orientation={applySequence(question.before, steps)} label="내 답안의 최종 모양" /><span>내 답안의 결과</span></div>
          <p><strong>{trials.at(-1)?.isCorrect ? "정답입니다." : "목표 모양과 다릅니다."}</strong><br />가장 짧은 정답: {shortestSolution(question).map((operation) => OPERATION_LABELS[operation]).join(" → ")}</p>
        </div> : null}
        {review ? <details key={question.id} className="my-4 rounded-2xl border border-slate-200 p-4">
          <summary className="cursor-pointer font-semibold">정답의 중간 모양 확인</summary>
          <ol className="mt-4 flex flex-wrap gap-4">{shortestSolution(question).map((operation, i, solution) => <li key={i} className="w-32 text-center text-sm">
            <ShapeFigure shape={question.shape} orientation={applySequence(question.before, solution.slice(0, i + 1))} label={`${i + 1}단계: ${OPERATION_LABELS[operation]}`} />
            <p>{i + 1}. {OPERATION_LABELS[operation]}</p>
          </li>)}</ol>
        </details> : null}
        {clicks >= CLICK_LIMIT && !feedback ? <p className={styles.notice} role="status">클릭 횟수를 모두 사용했습니다. 현재 답안을 제출하세요.</p> : null}
        <button type="button" className={styles.submit} disabled={feedback && !review} onClick={review ? nextQuestion : () => dispatch({ type: "SUBMIT", now: performance.now() })}>{review ? "다음 문제" : "답안 제출"}</button>
      </div>
    </div>
    <p className={styles.help}>라운드 {round} / 2 · {round === 1 ? "알파벳" : "격자 도형"} · 도형은 움직이지 않습니다. 변환 순서를 머릿속으로 생각해 주세요.</p>
    <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
  </section>;
}
