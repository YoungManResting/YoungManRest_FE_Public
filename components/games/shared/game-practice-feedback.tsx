"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "@/components/games/shared/game-practice-feedback.module.css";

export function GamePracticeFeedback({ correct, timedOut, children, onClose, autoAdvance = true }: {
  correct: boolean; timedOut: boolean; children?: ReactNode; onClose: () => void; autoAdvance?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={styles.dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <p>연습 피드백</p>
    <div className={styles.mark} data-correct={correct} aria-hidden="true">{correct ? "✓" : "×"}</div>
    <h2 id={titleId}>{timedOut ? "시간이 초과되었습니다." : correct ? "정답입니다." : "오답입니다."}</h2>
    {children}
    <p className={styles.help}>{autoAdvance ? "10초 후 자동으로 이어집니다." : "제시된 정보와 정답의 근거를 확인한 뒤 이어가세요."}</p>
    <button autoFocus className={styles.close} onClick={onClose}>닫기</button>
  </dialog>;
}
