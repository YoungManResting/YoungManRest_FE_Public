import { cookies } from "next/headers";

import type { CurrentUser } from "@/lib/api";

const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN ?? "http://localhost:8080";

/** 서버 컴포넌트에서 요청 쿠키를 백엔드로 전달해 현재 로그인 사용자를 읽는다. */
export async function getSessionUser(): Promise<CurrentUser | null> {
  const cookie = (await cookies()).toString();

  try {
    const response = await fetch(`${BACKEND_ORIGIN}/api/users/me`, {
      headers: cookie ? { cookie } : undefined,
    });

    if (!response.ok) return null;

    return (await response.json()) as CurrentUser;
  } catch {
    return null;
  }
}
