"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  PASSWORD_LENGTH,
  PasswordKeypad,
  PasswordKeypadSubmitButton,
} from "@/components/ui/password-keypad";
import { csrfHeader, request } from "@/lib/api-client";
import { preloadChimeSdk } from "@/lib/live/chime";
import type { LiveSession } from "@/lib/live/types";

export function LivePasswordEntry() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (password.length === PASSWORD_LENGTH) void preloadChimeSdk();
  }, [password]);

  const enterSession = async () => {
    if (password.length !== PASSWORD_LENGTH || submitting) return;

    setSubmitting(true);
    setError("");
    try {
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
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "입장하지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8 w-full max-w-[360px] [@media(max-height:600px)]:mt-5">
      <PasswordKeypad value={password} onChange={setPassword} />
      <div className="mt-5 min-h-[52px]">
        <PasswordKeypadSubmitButton
          disabled={password.length !== PASSWORD_LENGTH}
          submitting={submitting}
          onClick={() => void enterSession()}
        />
      </div>
      {error && <p className="mt-4 text-center text-[13px] leading-5 text-[#ff9f9f]" role="alert">{error}</p>}
    </div>
  );
}
