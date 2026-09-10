import { ApiError, csrfHeader, request, resetCsrfHeader } from "@/lib/api-client";

export type Repository = {
  id?: number;
  owner: string;
  name: string;
  url: string;
  defaultBranch: string;
  visibility: "private" | "public";
};

export type CurrentUser = {
  authenticated: boolean;
  registrationPending: boolean;
  userId: number | null;
  nickname: string | null;
  isAdmin: boolean;
  adsEnabled: boolean;
  oauthProvider: "GOOGLE" | "APPLE" | "GITHUB" | null;
  githubLogin: string | null;
  githubAvatarUrl: string | null;
  onboardingCompleted: boolean;
  repository: Repository | null;
};

export type RegistrationInput = {
  nickname: string;
};

export type OnboardingStart = {
  installationUrl: string;
};

export type AvailableRepository = Repository & { id: number };

type MobileLoginComplete = {
  redirectUrl: string;
};

export async function completeRegistration(input: RegistrationInput) {
  return request<CurrentUser>("/api/users/registration", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function changeNickname(nickname: string) {
  return request<CurrentUser>("/api/users/nickname", {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ nickname }),
  });
}

export async function completeMobileLogin() {
  return request<MobileLoginComplete>("/api/mobile/auth/complete", {
    method: "POST",
    headers: await csrfHeader(),
  });
}

export async function startOnboarding() {
  return request<OnboardingStart>("/api/users/onboarding", {
    method: "POST",
    headers: await csrfHeader(),
  });
}

export async function startGitHubInstallation(
  returnTo: string,
) {
  const start = async () =>
    request<OnboardingStart>("/api/github/installations", {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ returnTo }),
    });

  try {
    return await start();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 403) throw error;
    resetCsrfHeader();
    return start();
  }
}

export async function getAvailableGitHubRepositories() {
  return request<AvailableRepository[]>("/api/github/repositories");
}

export async function selectGitHubRepository(repositoryId: number) {
  return request<void>("/api/github/repositories/selection", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ repositoryId }),
  });
}

export async function disconnectGitHub() {
  return request<void>("/api/github/connection", {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}

export async function logOut() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    headers: await csrfHeader(),
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new ApiError("로그아웃하지 못했습니다.", response.status);
  }
}
