"use client";

import type {
  AudioVideoObserver,
  DataMessage,
  MeetingSession,
  VideoTileState,
} from "amazon-chime-sdk-js";
import { useEffect, useRef, useState } from "react";

import { csrfHeader, request } from "@/lib/api-client";
import {
  createMeetingSession,
  TRANSCRIPT_DATA_TOPIC,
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

export function LiveSessionViewer({
  presenterName,
  sessionSlug,
}: Readonly<{ presenterName: string; sessionSlug: string }>) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [lines, setLines] = useState<TranscriptLine[]>([]);

  useEffect(() => {
    const videoElement = videoRef.current;
    let meetingSession: MeetingSession | null = null;
    let observer: AudioVideoObserver | null = null;
    let disposed = false;
    let boundTileId: number | null = null;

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
          return [
            ...current,
            { id: data.itemId, text: data.text },
          ].slice(-3);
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
        return next.slice(-3);
      });
    };

    const connect = async () => {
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
            if (!disposed) setStatus("waiting");
          },
          audioVideoDidStop: () => {
            if (!disposed) setStatus("ended");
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
      } catch {
        if (!disposed) setStatus("error");
      }
    };

    void connect();
    return () => {
      disposed = true;
      if (meetingSession) {
        if (observer) meetingSession.audioVideo.removeObserver(observer);
        meetingSession.audioVideo.realtimeUnsubscribeFromReceiveDataMessage(
          TRANSCRIPT_DATA_TOPIC,
        );
        meetingSession.audioVideo.stop();
        void meetingSession.deviceController.destroy();
      }
      if (videoElement) videoElement.srcObject = null;
    };
  }, [sessionSlug]);

  const visibleLines = lines.filter((line) => line.text.trim()).slice(-2);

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
      {visibleLines.length > 0 && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-5 z-10 mx-auto w-[min(92%,900px)] rounded-2xl bg-black/70 px-5 py-4 shadow-2xl backdrop-blur-md sm:bottom-7 sm:px-6"
          aria-live="polite"
        >
          <p className="mb-1 text-xs font-semibold text-white/55">
            {presenterName}
          </p>
          <div className="space-y-1">
            {visibleLines.map((line) => (
              <p
                className="text-[16px] font-medium leading-6 tracking-[-0.01em] text-white sm:text-[18px] sm:leading-7"
                key={line.id}
              >
                {line.text}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
