"use client";

import { useRouter } from "next/navigation";

import { PasswordKeypad } from "@/components/ui/password-keypad";
import { csrfHeader, request } from "@/lib/api-client";
import { preloadChimeSdk } from "@/lib/live/chime";
import type { LiveSession } from "@/lib/live/types";

export function LivePasswordEntry() {
  const router = useRouter();

  const enterSession = async (password: string) => {
    const csrf = await csrfHeader();
    const liveSession = await request<LiveSession>(
      "/api/live-sessions/current/verify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrf },
        body: JSON.stringify({ password }),
      },
    );
    router.push(`/live/${encodeURIComponent(liveSession.sessionSlug)}`);
  };

  return (
    <PasswordKeypad
      className="mt-8 [@media(max-height:600px)]:mt-5"
      onPasswordComplete={() => void preloadChimeSdk()}
      onSubmit={enterSession}
    />
  );
}
