"use client";

import type {
  AudioVideoObserver,
  DataMessage,
  VideoTileState,
} from "amazon-chime-sdk-js";
import { useEffect, useRef, useState } from "react";

import { ApiError, csrfHeader, request } from "@/lib/api-client";
import {
  createMeetingSession,
  TRANSCRIPT_DATA_TOPIC,
  type LiveMeetingSession,
  type TranscriptDataMessage,
} from "@/lib/live/chime";
import type { ChimeJoin } from "@/lib/live/types";

type ConnectionStatus =
  | "connecting"
  | "connected"
  | "waiting"
  | "ended"
  | "error";
type TranscriptLine = { id: string; text: string };

const MAX_TRANSCRIPT_CHARACTERS = 300;
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY_MS = 3_000;

function keepRecentTranscript(lines: TranscriptLine[]) {
  let remaining = MAX_TRANSCRIPT_CHARACTERS;
  const recent: TranscriptLine[] = [];

  for (let index = lines.length - 1; index >= 0 && remaining > 0; index -= 1) {
    const line = lines[index];
    const text = line.text.slice(-remaining);
    recent.unshift({ ...line, text });
    remaining -= text.length;
  }

  return recent;
}

export function LiveSessionViewer({
  presenterName,
  sessionSlug,
}: Readonly<{ presenterName: string; sessionSlug: string }>) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [lines, setLines] = useState<TranscriptLine[]>([]);

  useEffect(() => {
    const videoElement = videoRef.current;
    let meetingSession: LiveMeetingSession | null = null;
    let observer: AudioVideoObserver | null = null;
    let disposed = false;
    let boundTileId: number | null = null;
    let reconnectAttempts = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const receiveTranscript = (message: DataMessage) => {
      if (message.throttled) return;

      let data: TranscriptDataMessage;
      try {
        data = JSON.parse(message.text()) as TranscriptDataMessage;
      } catch {
        return;
      }

      setLines((current) => {
        const existingIndex = current.findIndex((line) => line.id === data.itemId);
        if (existingIndex < 0) {
          if (data.type !== "delta" || !data.text) return current;
          return keepRecentTranscript([
            ...current,
            { id: data.itemId, text: data.text },
          ]);
        }

        const next = [...current];
        const existing = next[existingIndex];
        next[existingIndex] = {
          ...existing,
          text:
            data.type === "delta"
              ? `${existing.text}${data.text ?? ""}`
              : data.text || existing.text,
        };
        return keepRecentTranscript(next);
      });
    };

    const stopMeeting = () => {
      if (!meetingSession) return;
      if (observer) meetingSession.audioVideo.removeObserver(observer);
      meetingSession.audioVideo.realtimeUnsubscribeFromReceiveDataMessage(
        TRANSCRIPT_DATA_TOPIC,
      );
      meetingSession.audioVideo.stop();
      void meetingSession.destroy();
      meetingSession = null;
      observer = null;
    };

    const retryConnection = () => {
      if (disposed || reconnectTimer || reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        if (!disposed && reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
          setStatus("error");
        }
        return;
      }

      reconnectAttempts += 1;
      setStatus("connecting");
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        stopMeeting();
        void connect();
      }, RECONNECT_DELAY_MS);
    };

    async function connect() {
      try {
        const csrf = await csrfHeader();
        const join = await request<ChimeJoin>(
          `/api/live-sessions/${encodeURIComponent(sessionSlug)}/join`,
          { method: "POST", headers: csrf },
        );
        if (disposed) return;

        meetingSession = await createMeetingSession(join, "LiveViewer");
        observer = {
          audioVideoDidStart: () => {
            reconnectAttempts = 0;
            if (!disposed) setStatus("waiting");
          },
          audioVideoDidStop: () => {
            retryConnection();
          },
          videoTileDidUpdate: (tileState: VideoTileState) => {
            if (
              disposed ||
              !tileState.isContent ||
              tileState.tileId === null ||
              !videoElement
            ) {
              return;
            }
            boundTileId = tileState.tileId;
            reconnectAttempts = 0;
            meetingSession?.audioVideo.bindVideoElement(
              tileState.tileId,
              videoElement,
            );
            setStatus("connected");
          },
          videoTileWasRemoved: (tileId: number) => {
            if (tileId !== boundTileId) return;
            boundTileId = null;
            if (videoElement) videoElement.srcObject = null;
            if (!disposed) setStatus("waiting");
          },
        };

        meetingSession.audioVideo.addObserver(observer);
        meetingSession.audioVideo.realtimeSubscribeToReceiveDataMessage(
          TRANSCRIPT_DATA_TOPIC,
          receiveTranscript,
        );
        meetingSession.audioVideo.start();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setStatus("ended");
          return;
        }
        retryConnection();
      }
    }

    void connect();
    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      stopMeeting();
      if (videoElement) videoElement.srcObject = null;
    };
  }, [sessionSlug]);

  const transcript = lines
    .map((line) => line.text.trim())
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#080c16]">
      <video
        aria-label="라이브세션 공유 화면"
        autoPlay
        className="h-full w-full object-contain"
        muted
        playsInline
        ref={videoRef}
      />
      {status !== "connected" && (
        <p
          className="absolute inset-0 flex items-center justify-center text-sm text-white/45"
          role="status"
        >
          {status === "connecting"
            ? "라이브세션을 연결하고 있습니다."
            : status === "error"
              ? "라이브세션 연결을 확인해주세요."
              : status === "ended"
                ? "라이브세션이 종료되었습니다."
              : "발표자의 화면 공유를 기다리고 있습니다."}
        </p>
      )}
      {transcript && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-5 z-10 mx-auto w-[min(92%,900px)] rounded-2xl bg-black/70 px-5 py-4 shadow-2xl backdrop-blur-md sm:bottom-7 sm:px-6"
          aria-live="polite"
        >
          <p className="mb-1 text-xs font-semibold text-white/55">
            {presenterName}
          </p>
          <div className="relative h-12 overflow-hidden sm:h-14">
            <p className="absolute inset-x-0 bottom-0 whitespace-pre-wrap text-[16px] font-medium leading-6 tracking-[-0.01em] text-white sm:text-[18px] sm:leading-7">
              {transcript}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
