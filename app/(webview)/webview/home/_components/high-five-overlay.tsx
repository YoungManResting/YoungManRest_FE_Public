"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

import styles from "./high-five-overlay.module.css";

/** 손이 맞닿는 지점에서 방사형으로 퍼지는 반짝임 각도. */
const SPARK_ANGLES = [-72, -36, 0, 36, 72, 144, 180, 216] as const;

/** 출석하기 버튼을 누르면 열리는 하이파이브 애니메이션 오버레이. */
export function HighFiveOverlay({ onClose }: { onClose: () => void }) {
  const titleId = useId();
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    confirmButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className={`${styles.backdrop} fixed inset-0 z-[100] flex items-start justify-center bg-black/45 px-6 pt-10`}
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        role="dialog"
        className={`${styles.card} w-full max-w-[320px] rounded-3xl bg-white px-6 pb-6 pt-2 text-center shadow-[0_24px_60px_rgba(0,0,0,0.24)]`}
      >
        <div className="relative flex h-[148px] items-center justify-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <span
              className={`${styles.burst} col-start-1 row-start-1 size-[96px] rounded-full border-[3px] border-[#3182f6]`}
            />
            {SPARK_ANGLES.map((angle) => (
              <span
                key={angle}
                style={{ "--spark-angle": `${angle}deg` } as CSSProperties}
                className={`${styles.spark} col-start-1 row-start-1 h-3.5 w-[5px] rounded-full bg-[#3182f6]`}
              />
            ))}
          </span>

          <span
            aria-hidden="true"
            className={`${styles.handLeft} text-[54px] leading-none`}
          >
            🖐
          </span>
          <span
            aria-hidden="true"
            className={`${styles.handRight} text-[54px] leading-none`}
          >
            <span className="block -scale-x-100">🖐</span>
          </span>
        </div>

        <h2
          id={titleId}
          className={`${styles.caption} text-[22px] font-bold tracking-[-0.03em] text-[#191f28]`}
        >
          출석 완료!
        </h2>
        <p
          className={`${styles.caption} mt-1.5 text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]`}
        >
          오늘도 만나서 반가워요
        </p>

        <button
          ref={confirmButtonRef}
          type="button"
          onClick={onClose}
          className={`${styles.caption} mt-6 h-12 w-full cursor-pointer rounded-xl bg-[#3182f6] text-[16px] font-bold tracking-[-0.02em] text-white transition-colors hover:bg-[#1b64da]`}
        >
          확인
        </button>
      </section>
    </div>
  );
}
