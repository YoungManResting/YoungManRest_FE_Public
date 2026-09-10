import { csrfHeader, request } from "@/lib/api-client";

export type Viewer = {
  actorKey: string;
  displayName: string;
  authenticated: boolean;
  avatarNumber: number;
};
export type ChatMessage = Omit<Viewer, "authenticated"> & {
  id: number;
  clientMessageId: string;
  content: string;
  createdAt: string;
};
export type ClearEvent = Omit<Viewer, "authenticated"> & {
  id: number;
  gameSlug: string;
  gameTitle: string;
  mode: "practice" | "real";
  completedAt: string;
};
export type CommunitySnapshot = {
  viewer: Viewer;
  chatMessages: ChatMessage[];
  clearEvents: ClearEvent[];
  realtime: { webSocketUrl: string; documentName: string; token: string };
};

// Strict Mode and the completion hook must share the cookie-issuing request.
let snapshotRequest: Promise<CommunitySnapshot> | null = null;
export function getCommunitySnapshot() {
  if (!snapshotRequest) {
    const fetchSnapshot = () => request<CommunitySnapshot>("/api/ai-competency/community", { cache: "no-store" });
    snapshotRequest = (typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request("ai-community-identity", fetchSnapshot)
      : fetchSnapshot()).finally(() => { snapshotRequest = null; });
  }
  return snapshotRequest;
}

export async function sendChatMessage(clientMessageId: string, content: string) {
  return request<ChatMessage>("/api/ai-competency/chat/messages", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ clientMessageId, content }),
  });
}

export async function saveClearEvent(gameSlug: string, mode: "practice" | "real", clientCompletionId: string) {
  await getCommunitySnapshot();
  return request<ClearEvent>(`/api/ai-competency/games/${encodeURIComponent(gameSlug)}/clear-events`, {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ clientCompletionId, mode }),
  });
}

export function mergeCommunityItems<T extends { id: number }>(current: T[], incoming: T[], limit: number): T[] {
  return [...new Map([...current, ...incoming].map((item) => [item.id, item])).values()]
    .sort((a, b) => a.id - b.id).slice(-limit);
}

export function avatarSource(number: number) {
  return `/images/ai-competency/user-chat/${String(number).padStart(3, "0")}.webp`;
}

