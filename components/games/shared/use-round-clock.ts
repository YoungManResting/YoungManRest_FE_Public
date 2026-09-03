"use client";

import { useEffect, useState } from "react";

/**
 * 표시용 남은 시간만 주기적으로 갱신하고, 시간이 끝나면 한 번 알린다.
 * `endsAt`은 `performance.now()` 기준이며 `null`이면 시계를 멈춘다.
 * `onExpire`는 `useCallback`으로 안정화해서 넘겨야 한다.
 */
export function useRoundClock(endsAt: number | null, onExpire: () => void) {
  const [remainingMs, setRemainingMs] = useState(0);

  useEffect(() => {
    if (endsAt === null) return;

    const tick = () => {
      const remaining = endsAt - performance.now();
      setRemainingMs(Math.max(0, remaining));
      if (remaining <= 0) onExpire();
    };

    tick();
    const timer = window.setInterval(tick, 100);

    return () => window.clearInterval(timer);
  }, [endsAt, onExpire]);

  return remainingMs;
}
