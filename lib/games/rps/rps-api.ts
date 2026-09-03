import { csrfHeader, request } from "@/lib/api-client";
import type { RpsGameResult } from "@/lib/games/rps/rps-types";

/** 로그인 사용자의 완료 기록을 한 번의 요청으로 저장한다. */
export async function saveRpsSession(result: RpsGameResult) {
  return request<void>("/api/games/rps/sessions", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(result),
  });
}
