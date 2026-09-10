"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";
import { GameCountdown } from "@/components/games/shared/game-countdown";
import { GameIntro } from "@/components/games/shared/game-intro";
import { GameQuitButton, GameShell, GameStageCard } from "@/components/games/shared/game-layout";
import { GameResultPanel } from "@/components/games/shared/game-result-panel";
import { useGameSession } from "@/components/games/shared/use-game-session";
import { useRoundClock } from "@/components/games/shared/use-round-clock";
import { PathBoard } from "@/components/games/path/path-board";
import styles from "@/components/games/path/path-game.module.css";
import {
  CLICK_LIMIT, QUESTION_COUNT, QUESTION_DURATION_MS, createInitialPathState,
  createPathPuzzle, createPathResult, pathReducer,
} from "@/lib/games/path/path-engine";
import { formatReactionTime, formatSeconds, MODE_LABEL } from "@/lib/games/shared/game-labels";

export function PathGame({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [state, dispatch] = useReducer(pathReducer, undefined, createInitialPathState);
  const { phase, mode, puzzle, fences, clicks, trials, roundEndsAt, startedAt, finishedAt } = state;
  const startRound = useCallback(() => {
    dispatch({ type: "START_ROUND", puzzle: createPathPuzzle(), now: performance.now() });
  }, []);
  const expire = useCallback(() => dispatch({ type: "EXPIRE", now: performance.now() }), []);
  const remainingMs = useRoundClock(roundEndsAt, expire);
  const nextQuestion = useCallback(() => {
    dispatch({ type: "NEXT_QUESTION", puzzle: createPathPuzzle(trials.length), now: performance.now() });
  }, [trials.length]);

  useEffect(() => {
    if (phase !== "FEEDBACK" || mode !== "real") return;
    const timer = window.setTimeout(nextQuestion, 900);
    return () => window.clearTimeout(timer);
  }, [phase, mode, nextQuestion]);

  const result = useMemo(() => {
    if (phase !== "RESULT" || startedAt === null || finishedAt === null) return null;
    return createPathResult({ mode, trials, durationMs: Math.round(finishedAt - startedAt) });
  }, [phase, mode, trials, startedAt, finishedAt]);
  const { saveStatus, localHistory } = useGameSession({ result, isLoggedIn });

  if (phase === "INTRO") {
    return (
      <GameShell>
        <GameIntro
          description={<>울타리로 방향을 바꾸어 <strong className="font-semibold text-[#191f28]">교통수단을 같은 색 손님에게</strong> 보내세요.</>}
          rules={[
            { text: "교통수단은 직진하며, 대각선 울타리를 만나면 90도로 방향을 바꿉니다." },
            { text: "X의 원하는 대각선을 눌러 울타리를 설치하세요. 다시 누르면 삭제되고, 반대 대각선을 누르면 방향이 바뀝니다." },
            { text: "설치·방향 변경·삭제 모두 클릭 1회입니다. 20회 안에 표시된 울타리 수와 정확히 맞추고 제출하세요." },
            { text: "하나의 울타리를 여러 교통수단이 공유할 수 있습니다. 모든 색의 연결을 확인하세요." },
          ]}
          mode={mode}
          onModeChange={(nextMode) => dispatch({ type: "SELECT_MODE", mode: nextMode })}
          modeDescription={mode === "practice" ? "제출 후 실제 이동 경로와 정답 여부를 확인하고 다음 문제로 넘어갑니다." : "정답 안내 없이 다음 문제로 자동 이동합니다."}
          options={<p className="text-sm text-[#8b95a1]">연습용 구성: 총 {QUESTION_COUNT}문항 · 문항당 {QUESTION_DURATION_MS / 1000}초. 공식 검사와 문항·제한시간이 다를 수 있습니다.</p>}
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
          summary={[MODE_LABEL[mode], "길 만들기", formatSeconds(result.durationMs)].join(" · ")}
          scoreLabel="경로 연결 정답률"
          metrics={[
            { label: "평균 풀이 시간", value: formatReactionTime(result.averageReactionTimeMs) },
            { label: "평균 클릭", value: result.detail.averageClicks === null ? "—" : result.detail.averageClicks + "회" },
            { label: "시간 초과", value: result.detail.timeoutCount + "문항" },
            { label: "최고 연속 정답", value: result.bestStreak + "문항" },
          ]}
          breakdowns={[{
            title: "울타리 수별 정답률",
            rows: [
              { label: "울타리 1~2개", stat: result.detail.byFenceCount.simple },
              { label: "울타리 3~4개", stat: result.detail.byFenceCount.complex },
            ],
          }]}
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
        <GameStageCard eyebrow="길 만들기" title="울타리로 길을 연결하세요" description="같은 색 교통수단과 손님을 확인하고, 필요한 울타리 위치를 먼저 생각하세요.">
          <GameCountdown onFinish={startRound} />
        </GameStageCard>
      </GameShell>
    );
  }

  if (!puzzle) return null;
  const feedback = phase === "FEEDBACK";
  const lastTrial = feedback ? trials.at(-1) : null;
  const seconds = Math.ceil(remainingMs / 1000);
  const time = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  const message = lastTrial
    ? mode === "real" ? "답안을 제출했습니다. 다음 화면으로 이동합니다."
      : lastTrial.timedOut ? "시간이 종료되었습니다. 이동 경로를 확인하세요."
        : lastTrial.isCorrect ? "정답입니다. 모든 교통수단이 손님에게 도착했어요."
          : lastTrial.placedCount !== puzzle.fenceCount ? "울타리 수가 맞지 않습니다. 이동 경로를 확인하세요."
            : "연결되지 않은 교통수단이 있습니다. 이동 경로를 확인하세요."
    : clicks >= CLICK_LIMIT ? "클릭 가능 횟수를 모두 사용했습니다. 현재 답안을 제출하세요." : null;

  return (
    <section className={styles.surface} aria-label="길 만들기 게임">
      <div className={styles.panel}>
        <header className={styles.header}>
          <span className={styles.number} aria-label="문제 번호">{feedback ? trials.length : trials.length + 1}</span>
          <p>정답의 울타리 수에 맞게 울타리를 설치하여 교통수단을 정해진 손님에게 보내 주세요.</p>
          <time className={styles.timer} data-urgent={seconds <= 5} aria-label={"남은 시간 " + seconds + "초"}>{time}</time>
        </header>
        <div className={styles.body}>
          <dl className={styles.counters}>
            <div><dt>클릭 가능<br />횟수</dt><dd>{CLICK_LIMIT - clicks}</dd></div>
            <div><dt>정답의<br />울타리 수</dt><dd>{puzzle.fenceCount}</dd></div>
          </dl>
          <PathBoard
            puzzle={puzzle}
            fences={fences}
            disabled={feedback || clicks >= CLICK_LIMIT}
            showRoutes={feedback && mode === "practice"}
            onFence={(cell, fence) => dispatch({ type: "SET_FENCE", cell, fence, now: performance.now() })}
          />
          <div role="status" aria-live="polite">
            {message ? <p className={styles.feedback}>{message}</p> : null}
          </div>
          {feedback && mode === "practice" ? <details key={puzzle.id} className="mx-auto my-5 max-w-xl rounded-2xl border border-slate-200 p-4">
            <summary className="cursor-pointer font-semibold">정답 울타리와 경로 확인</summary>
            <p className="my-3 text-sm">정답의 한 가지 예시입니다. 내 경로와 비교하고, 하나의 울타리를 여러 교통수단이 함께 사용하는지 확인하세요.</p>
            <PathBoard puzzle={puzzle} fences={puzzle.solution} disabled showRoutes onFence={() => {}} />
          </details> : null}
          <button
            type="button"
            className={styles.submit}
            onClick={feedback ? nextQuestion : () => dispatch({ type: "SUBMIT", now: performance.now() })}
          >
            {feedback ? trials.length >= QUESTION_COUNT ? "결과 보기" : "다음 문제" : "제출"}
          </button>
        </div>
      </div>
      <p className={styles.help}>대각선을 클릭해 설치·변경하고, 같은 대각선을 다시 클릭해 삭제할 수 있어요.</p>
      <GameQuitButton onQuit={() => dispatch({ type: "RESET" })} />
    </section>
  );
}
