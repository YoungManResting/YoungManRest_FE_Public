import { ApiError, csrfHeader, request } from "@/lib/api-client";

export type Repository = {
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
