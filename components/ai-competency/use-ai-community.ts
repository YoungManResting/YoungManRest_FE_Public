"use client";

import { useEffect, useState } from "react";
import { HocuspocusProvider } from "@hocuspocus/provider";
import { Doc } from "yjs";
import {
  getCommunitySnapshot, mergeCommunityItems,
  type ChatMessage, type ClearEvent, type CommunitySnapshot, type Viewer,
} from "@/lib/ai-competency/community-api";

export function useAiCommunity() {
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [clears, setClears] = useState<ClearEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let disposed = false;
    let provider: HocuspocusProvider | undefined;
    const document = new Doc();
    const mergeSnapshot = (snapshot: CommunitySnapshot) => {
      if (disposed) return;
      setViewer(snapshot.viewer);
      setMessages((items) => mergeCommunityItems(items, snapshot.chatMessages, 50));
      setClears((items) => mergeCommunityItems(items, snapshot.clearEvents, 20));
      setError(null);
    };
    const refresh = async () => {
      try {
        const snapshot = await getCommunitySnapshot();
        mergeSnapshot(snapshot);
        return snapshot;
      } catch (failure) {
        if (!disposed) setError(failure instanceof Error ? failure.message : "채팅을 불러오지 못했습니다.");
        throw failure;
      }
    };
    void refresh().then((snapshot) => {
      if (disposed) return;
      provider = new HocuspocusProvider({
        url: snapshot.realtime.webSocketUrl,
        name: snapshot.realtime.documentName,
        document,
        awareness: null,
        token: async () => (await refresh()).realtime.token,
        // Fetch after subscription too, covering events committed between snapshot and connection.
        onSynced: () => { void refresh().catch(() => {}); },
        onDisconnect: () => { if (!disposed) setError("실시간 연결을 다시 시도하고 있습니다."); },
        onAuthenticationFailed: () => { if (!disposed) setError("실시간 연결 인증에 실패했습니다. 다시 연결해 주세요."); },
        onStateless: ({ payload }) => {
          if (disposed) return;
          try {
            const event = JSON.parse(payload);
            if (event.version !== 1 || event.channel !== "ai-competency" ||
                !Number.isSafeInteger(event.data?.id)) return;
            if (event.type === "chat.message.created") {
              setMessages((items) => mergeCommunityItems(items, [event.data as ChatMessage], 50));
            } else if (event.type === "game.clear.created") {
              setClears((items) => mergeCommunityItems(items, [event.data as ClearEvent], 20));
            }
          } catch { /* Unknown messages are ignored. */ }
        },
      });
    }).catch(() => {});
    const onVisible = () => {
      if (window.document.visibilityState === "visible") void refresh().catch(() => {});
    };
    window.addEventListener("focus", onVisible);
    window.document.addEventListener("visibilitychange", onVisible);
    return () => {
      disposed = true;
      window.removeEventListener("focus", onVisible);
      window.document.removeEventListener("visibilitychange", onVisible);
      provider?.destroy();
      document.destroy();
    };
  }, [attempt]);

  return {
    viewer, messages, clears, error,
    retry: () => setAttempt((value) => value + 1),
    addMessage: (message: ChatMessage) => {
      setMessages((items) => mergeCommunityItems(items, [message], 50));
      // REST author identity remains authoritative if login changed in another tab.
      void getCommunitySnapshot().then((snapshot) => setViewer(snapshot.viewer)).catch(() => {});
    },
  };
}

