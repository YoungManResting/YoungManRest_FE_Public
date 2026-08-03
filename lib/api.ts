export type Repository = {
  owner: string;
  name: string;
  url: string;
  defaultBranch: string;
  visibility: "private" | "public";
};

export type CurrentUser = {
  authenticated: boolean;
  userId: number | null;
  nickname: string | null;
  githubLogin: string | null;
  githubAvatarUrl: string | null;
  onboardingCompleted: boolean;
  onboardingCompletedAt: string | null;
  repository: Repository | null;
};

export type OnboardingInput = {
  nickname: string;
};

export type OnboardingStart = {
  installationUrl: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

function csrfToken() {
  const token = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
    ?.split("=")[1];

  return token ? decodeURIComponent(token) : null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const token = csrfToken();

  if (token && !headers.has("X-XSRF-TOKEN")) {
    headers.set("X-XSRF-TOKEN", token);
  }

  const response = await fetch(path, {
    ...init,
    headers,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.message ?? "요청을 처리하지 못했습니다.", response.status);
  }

  return response.json() as Promise<T>;
}

export function getCurrentUser() {
  return request<CurrentUser>("/api/users/me");
}

export async function completeOnboarding(input: OnboardingInput) {
  if (!csrfToken()) {
    await getCurrentUser();
  }

  return request<OnboardingStart>("/api/users/onboarding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function logOut() {
  if (!csrfToken()) {
    await getCurrentUser();
  }

  const response = await fetch("/api/auth/logout", {
    method: "POST",
    headers: csrfToken() ? { "X-XSRF-TOKEN": csrfToken()! } : undefined,
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new ApiError("로그아웃하지 못했습니다.", response.status);
  }
}
