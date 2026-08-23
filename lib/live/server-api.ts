import { headers } from "next/headers";

import type { LiveSession } from "@/lib/live/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

export async function getCurrentLiveSession(): Promise<LiveSession | null> {
  const response = await fetch(`${API_BASE_URL}/api/live-sessions/current`, {
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("라이브세션 정보를 불러오지 못했습니다.");
  return response.json() as Promise<LiveSession>;
}

export async function getLiveSessionAccess(
  sessionSlug: string,
): Promise<LiveSession | null> {
  const cookie = (await headers()).get("cookie");
  const response = await fetch(
    `${API_BASE_URL}/api/live-sessions/${encodeURIComponent(sessionSlug)}/access`,
    {
      headers: cookie ? { cookie } : undefined,
      cache: "no-store",
    },
  );

  if ([401, 403, 404].includes(response.status)) return null;
  if (!response.ok) throw new Error("라이브세션 입장 정보를 확인하지 못했습니다.");
  return response.json() as Promise<LiveSession>;
}
