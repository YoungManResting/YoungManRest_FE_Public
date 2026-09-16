import { csrfHeader, request } from "@/lib/api-client";

export type VibeCoachMessageResponse = {
  conversationId: string;
  answer: string;
  evaluation: string;
  score: number;
};

export async function sendVibeCoachMessage(input: {
  problemId: number;
  message: string;
  conversationId: string | null;
}) {
  return request<VibeCoachMessageResponse>("/api/vibe-coach/messages", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
