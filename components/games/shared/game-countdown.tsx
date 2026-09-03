"use client";

import { useEffect, useState } from "react";

const STEP_MS = 750;

/**
 * 3 → 1 카운트다운 후 게임을 시작한다. 라운드가 바뀔 때마다 처음부터
 * 보여주려면 호출하는 쪽에서 `key`를 바꿔 새로 마운트한다.
 * `onFinish`는 `useCallback`으로 안정화해서 넘겨야 한다.
 */
export function GameCountdown({ onFinish }: { onFinish: () => void }) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setCountdown(2), STEP_MS),
      window.setTimeout(() => setCountdown(1), STEP_MS * 2),
      window.setTimeout(onFinish, STEP_MS * 3),
    ];

    return () => timers.forEach(window.clearTimeout);
  }, [onFinish]);

  return (
    <p
      aria-live="polite"
      className="mt-10 text-[56px] font-bold leading-none tabular-nums text-[#191f28]"
    >
      {countdown}
    </p>
  );
}
