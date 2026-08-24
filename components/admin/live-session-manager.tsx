"use client";

import type { MeetingSession } from "amazon-chime-sdk-js";
import { useEffect, useRef, useState } from "react";

import { csrfHeader, request } from "@/lib/api-client";
import {
  FIELD_CLASS_NAME,
  FIELD_IDLE_CLASS_NAME,
  FIELD_INPUT_CLASS_NAME,
  FIELD_LABEL_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  PRIMARY_BUTTON_READY_CLASS_NAME,
} from "@/lib/form/field-styles";
import {
  createMeetingSession,
  TRANSCRIPT_DATA_TOPIC,
  type TranscriptDataMessage,
} from "@/lib/live/chime";
import type { LiveSession, LiveSessionStart } from "@/lib/live/types";

const INPUT_CLASS_NAME = `${FIELD_INPUT_CLASS_NAME} ${FIELD_IDLE_CLASS_NAME}`;
const STOP_BUTTON_CLASS_NAME =
  "inline-flex h-12 min-w-[132px] cursor-pointer items-center justify-center rounded-full border border-[rgba(13,13,13,0.18)] bg-white px-8 text-[15px] font-semibold leading-6 text-[#0d0d0d] transition-colors duration-150 hover:bg-[rgba(13,13,13,0.04)] disabled:cursor-not-allowed disabled:opacity-40";
const MAX_TRANSCRIPT_MESSAGE_BYTES = 1_900;
const MAX_TRANSCRIPTION_RECONNECT_ATTEMPTS = 3;
const TRANSCRIPTION_RECONNECT_DELAY_MS = 3_000;

type BroadcastResources = {
  displayStream: MediaStream;
  microphoneStream: MediaStream;
  meetingSession: MeetingSession;
  sessionSlug: string;
  transcriptionPeer: RTCPeerConnection;
};

export function LiveSessionManager({
  initialSession,
}: Readonly<{ initialSession: LiveSession | null }>) {
  const resourcesRef = useRef<BroadcastResources | null>(null);
  const transcriptionReconnectAttemptsRef = useRef(0);
  const transcriptionReconnectingRef = useRef(false);
  const activeSessionRef = useRef<LiveSession | null>(initialSession);
  const csrfHeadersRef = useRef<Record<string, string> | null>(null);
  const [sessionName, setSessionName] = useState(
    initialSession?.sessionName ?? "",
  );
  const [presenterName, setPresenterName] = useState(
    initialSession?.presenterName ?? "",
  );
  const [password, setPassword] = useState("");
  const [activeSession, setActiveSession] = useState(initialSession);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const stopBrowserMedia = () => {
    const resources = resourcesRef.current;
    if (!resources) return;

    resourcesRef.current = null;
    transcriptionReconnectingRef.current = false;
    resources.transcriptionPeer.close();
    void resources.meetingSession.audioVideo.stopContentShare();
    resources.meetingSession.audioVideo.stop();
    void resources.meetingSession.deviceController.destroy();
    resources.displayStream.getTracks().forEach((track) => track.stop());
    resources.microphoneStream.getTracks().forEach((track) => track.stop());
  };

  useEffect(() => {
    void csrfHeader()
      .then((headers) => {
        csrfHeadersRef.current = headers;
      })
      .catch(() => undefined);

    const handlePageHide = () => {
      if (!activeSessionRef.current) return;

      activeSessionRef.current = null;
      stopBrowserMedia();
      const csrfHeaders = csrfHeadersRef.current;
      if (!csrfHeaders) return;

      void fetch("/api/admin/live-sessions/stop", {
        method: "POST",
        credentials: "same-origin",
        headers: csrfHeaders,
        keepalive: true,
      });
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      stopBrowserMedia();
    };
  }, []);

  const canStart =
    sessionName.trim().length > 0 &&
    presenterName.trim().length > 0 &&
    /^\d{6}$/.test(password) &&
    !saving;

  const requestStopSession = async () => {
    const csrf = csrfHeadersRef.current ?? (await csrfHeader());
    csrfHeadersRef.current = csrf;
    await request<void>("/api/admin/live-sessions/stop", {
      method: "POST",
      headers: csrf,
    });
  };

  const retryTranscription = async (failedPeer: RTCPeerConnection) => {
    const resources = resourcesRef.current;
    if (
      !resources ||
      resources.transcriptionPeer !== failedPeer ||
      transcriptionReconnectingRef.current
    ) {
      return;
    }

    if (
      transcriptionReconnectAttemptsRef.current >=
      MAX_TRANSCRIPTION_RECONNECT_ATTEMPTS
    ) {
      setError("실시간 음성 전사 연결이 끊어졌습니다.");
      return;
    }

    transcriptionReconnectingRef.current = true;
    transcriptionReconnectAttemptsRef.current += 1;
    setError("실시간 음성 전사를 다시 연결하고 있습니다.");
    await new Promise((resolve) =>
      setTimeout(resolve, TRANSCRIPTION_RECONNECT_DELAY_MS),
    );

    const activeResources = resourcesRef.current;
    if (!activeResources || activeResources.transcriptionPeer !== failedPeer) {
      transcriptionReconnectingRef.current = false;
      return;
    }

    try {
      const csrf = csrfHeadersRef.current ?? (await csrfHeader());
      const peer = await connectTranscription(
        activeResources.microphoneStream,
        activeResources.meetingSession,
        activeResources.sessionSlug,
        csrf,
      );
      activeResources.transcriptionPeer = peer;
    } catch {
      transcriptionReconnectingRef.current = false;
      void retryTranscription(failedPeer);
      return;
    }

    failedPeer.close();
    transcriptionReconnectingRef.current = false;
  };

  const connectTranscription = async (
    microphoneStream: MediaStream,
    meetingSession: MeetingSession,
    sessionSlug: string,
    csrf: Record<string, string>,
  ) => {
    const peer = new RTCPeerConnection();
    const events = peer.createDataChannel("oai-events");

    microphoneStream.getAudioTracks().forEach((track) => {
      peer.addTrack(track, microphoneStream);
    });
    events.addEventListener("message", (event: MessageEvent<string>) => {
      let message: {
        type?: string;
        item_id?: string;
        delta?: string;
        transcript?: string;
      };
      try {
        message = JSON.parse(event.data) as typeof message;
      } catch {
        return;
      }

      if (!message.item_id) return;
      let transcript: TranscriptDataMessage | null = null;
      if (
        message.type ===
          "conversation.item.input_audio_transcription.delta" &&
        message.delta
      ) {
        transcript = {
          type: "delta",
          itemId: message.item_id,
          text: message.delta,
        };
      } else if (
        message.type ===
        "conversation.item.input_audio_transcription.completed"
      ) {
        transcript = {
          type: "completed",
          itemId: message.item_id,
          text: message.transcript,
        };
      }

      if (transcript) {
        const payload = JSON.stringify(transcript);
        if (new TextEncoder().encode(payload).byteLength > MAX_TRANSCRIPT_MESSAGE_BYTES) {
          return;
        }
        meetingSession.audioVideo.realtimeSendDataMessage(
          TRANSCRIPT_DATA_TOPIC,
          payload,
          30_000,
        );
      }
    });
    peer.addEventListener("connectionstatechange", () => {
      if (peer.connectionState === "connected") {
        transcriptionReconnectAttemptsRef.current = 0;
        setError("");
      } else if (peer.connectionState === "failed") {
        void retryTranscription(peer);
      }
    });

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    const response = await fetch(
      `/api/admin/live-sessions/${encodeURIComponent(sessionSlug)}/transcription-session`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/sdp", ...csrf },
        body: offer.sdp,
      },
    );
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;
      peer.close();
      throw new Error(body?.message ?? "실시간 전사를 시작하지 못했습니다.");
    }
    await peer.setRemoteDescription({
      type: "answer",
      sdp: await response.text(),
    });
    return peer;
  };

  const startSession = async () => {
    if (!canStart) return;

    setSaving(true);
    setError("");
    transcriptionReconnectAttemptsRef.current = 0;
    let displayStream: MediaStream | null = null;
    let microphoneStream: MediaStream | null = null;
    let meetingSession: MeetingSession | null = null;
    let transcriptionPeer: RTCPeerConnection | null = null;
    let serverStarted = false;

    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error("이 브라우저에서는 화면 공유를 사용할 수 없습니다.");
      }

      stopBrowserMedia();
      displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "monitor",
          frameRate: { ideal: 30, max: 30 },
        },
        audio: false,
      });
      const videoTrack = displayStream.getVideoTracks()[0];
      const displaySurface = videoTrack?.getSettings().displaySurface;
      if (!videoTrack || (displaySurface && displaySurface !== "monitor")) {
        throw new Error("화면 선택 창에서 전체 화면을 선택해주세요.");
      }

      microphoneStream = await navigator.mediaDevices.getUserMedia({
        video: false,
        audio: {
          autoGainControl: true,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      const csrf = await csrfHeader();
      csrfHeadersRef.current = csrf;
      const liveSession = await request<LiveSessionStart>(
        "/api/admin/live-sessions/start",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...csrf },
          body: JSON.stringify({ sessionName, presenterName, password }),
        },
      );
      serverStarted = true;

      meetingSession = await createMeetingSession(liveSession.chime, "LivePresenter");
      meetingSession.audioVideo.start();
      await meetingSession.audioVideo.startContentShare(displayStream);
      transcriptionPeer = await connectTranscription(
        microphoneStream,
        meetingSession,
        liveSession.sessionSlug,
        csrf,
      );

      resourcesRef.current = {
        displayStream,
        microphoneStream,
        meetingSession,
        sessionSlug: liveSession.sessionSlug,
        transcriptionPeer,
      };
      videoTrack.addEventListener(
        "ended",
        () => {
          stopBrowserMedia();
          activeSessionRef.current = null;
          setActiveSession(null);
          void requestStopSession();
        },
        { once: true },
      );
      activeSessionRef.current = liveSession;
      setActiveSession(liveSession);
      setSessionName(liveSession.sessionName);
      setPresenterName(liveSession.presenterName);
    } catch (caught) {
      transcriptionPeer?.close();
      if (meetingSession) {
        void meetingSession.audioVideo.stopContentShare();
        meetingSession.audioVideo.stop();
        void meetingSession.deviceController.destroy();
      }
      displayStream?.getTracks().forEach((track) => track.stop());
      microphoneStream?.getTracks().forEach((track) => track.stop());
      if (serverStarted) await requestStopSession().catch(() => undefined);
      if (caught instanceof DOMException && caught.name === "NotAllowedError") {
        setError("화면 공유 또는 마이크 권한이 허용되지 않았습니다.");
      } else {
        setError(
          caught instanceof Error
            ? caught.message
            : "발표를 시작하지 못했습니다.",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const stopSession = async () => {
    if (!activeSession || saving) return;
    setSaving(true);
    setError("");
    try {
      await requestStopSession();
      stopBrowserMedia();
      activeSessionRef.current = null;
      setActiveSession(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "발표를 중지하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-7"
      onSubmit={(event) => {
        event.preventDefault();
        void startSession();
      }}
    >
      <div className={FIELD_CLASS_NAME}>
        <label className={FIELD_LABEL_CLASS_NAME} htmlFor="live-session-name">
          라이브세션 이름
        </label>
        <input
          className={INPUT_CLASS_NAME}
          id="live-session-name"
          name="sessionName"
          onChange={(event) => setSessionName(event.target.value)}
          type="text"
          value={sessionName}
        />
      </div>
      <div className={FIELD_CLASS_NAME}>
        <label className={FIELD_LABEL_CLASS_NAME} htmlFor="live-presenter-name">
          발표자 이름
        </label>
        <input
          className={INPUT_CLASS_NAME}
          id="live-presenter-name"
          name="presenterName"
          onChange={(event) => setPresenterName(event.target.value)}
          type="text"
          value={presenterName}
        />
      </div>
      <div className={FIELD_CLASS_NAME}>
        <label className={FIELD_LABEL_CLASS_NAME} htmlFor="live-password">
          비밀번호
        </label>
        <input
          className={INPUT_CLASS_NAME}
          id="live-password"
          inputMode="numeric"
          maxLength={6}
          name="password"
          onChange={(event) =>
            setPassword(event.target.value.replace(/\D/g, "").slice(0, 6))
          }
          type="text"
          value={password}
        />
      </div>
      <div className="flex flex-nowrap items-center gap-3">
        <button
          className={`${PRIMARY_BUTTON_CLASS_NAME} ${PRIMARY_BUTTON_READY_CLASS_NAME} disabled:cursor-not-allowed disabled:opacity-40`}
          disabled={!canStart}
          type="submit"
        >
          {saving ? "처리 중" : "발표 시작"}
        </button>
        <button
          className={STOP_BUTTON_CLASS_NAME}
          disabled={!activeSession || saving}
          onClick={() => void stopSession()}
          type="button"
        >
          발표 중지
        </button>
      </div>
      {activeSession && (
        <p className="text-[13px] leading-5 text-green-700" role="status">
          /live/{activeSession.sessionSlug} 에서 발표가 진행 중입니다.
        </p>
      )}
      {error && (
        <p className="text-[13px] leading-5 text-red-500" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
