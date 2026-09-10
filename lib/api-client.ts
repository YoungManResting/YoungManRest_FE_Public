/**
 * 브라우저에서 같은 출처(`/api/...`)로 보내는 요청. 상대 경로를 쓰기 때문에
 * `SESSION` 쿠키가 1st-party 로 유지된다. 서버 컴포넌트에서 쿠키를 직접
 * 실어 보내는 읽기 전용 호출은 도메인별 `server-api.ts` 쪽에 있다.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

type CsrfToken = {
  headerName: string;
  token: string;
};

let csrfHeaderPromise: Promise<Record<string, string>> | null = null;

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const fallbackMessage =
      response.status === 401
        ? "로그인이 만료되었습니다. 다시 로그인해 주세요."
        : response.status === 403
          ? "보안 토큰이 만료되었습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요."
          : response.status >= 500
            ? `서버에서 요청을 처리하지 못했습니다. (HTTP ${response.status})`
            : `요청에 실패했습니다. (HTTP ${response.status})`;
    const retryAfter = Number(response.headers.get("Retry-After"));
    throw new ApiError(body?.message ?? fallbackMessage, response.status,
      retryAfter > 0 && Number.isFinite(retryAfter) ? retryAfter : undefined);
  }

  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

/** 백엔드는 CSRF 토큰을 세션에 보관하고 이 엔드포인트로만 노출한다. */
export async function csrfHeader(): Promise<Record<string, string>> {
  if (!csrfHeaderPromise) {
    csrfHeaderPromise = request<CsrfToken>("/api/auth/csrf")
      .then(({ headerName, token }) => ({ [headerName]: token }))
      .catch((error: unknown) => {
        csrfHeaderPromise = null;
        throw error;
      });
  }

  return csrfHeaderPromise;
}

export function resetCsrfHeader() {
  csrfHeaderPromise = null;
}
