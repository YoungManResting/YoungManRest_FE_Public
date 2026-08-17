/** 로그인·비로그인 구분 없이 1분에 허용하는 폼 제출 횟수. */
export const FORM_SUBMIT_LIMIT = 5;

/** 제출 횟수를 세는 구간. */
export const FORM_SUBMIT_WINDOW_MS = 60_000;

type RateLimitResult =
  | { allowed: true; history: number[] }
  | { allowed: false; history: number[]; retryAfterSeconds: number };

/**
 * 제출 이력에서 유효 구간만 남기고 한 번의 제출 자리를 확보한다.
 * 백엔드 연동 전까지는 클라이언트에서만 호출한다.
 */
export function takeSubmitSlot(
  history: readonly number[],
  now: number = Date.now(),
): RateLimitResult {
  const recent = history.filter((at) => now - at < FORM_SUBMIT_WINDOW_MS);

  if (recent.length >= FORM_SUBMIT_LIMIT) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((FORM_SUBMIT_WINDOW_MS - (now - oldest)) / 1000),
    );

    return { allowed: false, history: recent, retryAfterSeconds };
  }

  return { allowed: true, history: [...recent, now] };
}
