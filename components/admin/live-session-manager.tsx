"use client";

import type {
  AudioVideoObserver,
  ContentShareObserver,
  MeetingSession,
} from "amazon-chime-sdk-js";
import { useEffect, useRef, useState } from "react";

import { csrfHeader, request } from "@/lib/api-client";
import {
  createMeetingSession,
  TRANSCRIPT_DATA_TOPIC,
  type LiveMeetingSession,
  type TranscriptDataMessage,
} from "@/lib/live/chime";
import type { LiveSession, LiveSessionStart } from "@/lib/live/types";

const MAX_TRANSCRIPT_MESSAGE_BYTES = 1_900;
const MAX_TRANSCRIPTION_RECONNECT_ATTEMPTS = 3;
const TRANSCRIPTION_RECONNECT_DELAY_MS = 3_000;
const MAX_BROADCAST_RECOVERY_ATTEMPTS = 5;
const BROADCAST_RECOVERY_DELAY_MS = 3_000;

type BroadcastResources = {
  audioVideoObserver: AudioVideoObserver;
  contentShareObserver: ContentShareObserver;
  displayStream: MediaStream;
  microphoneStream: MediaStream | null;
  meetingSession: LiveMeetingSession;
  sessionSlug: string;
  transcriptionPeer: RTCPeerConnection | null;
};

function disposeBroadcastResources(resources: BroadcastResources, stopTracks: boolean) {
  const transcriptionPeer = resources.transcriptionPeer;
  resources.transcriptionPeer = null;
  transcriptionPeer?.close();
  resources.meetingSession.audioVideo.removeObserver(resources.audioVideoObserver);
  resources.meetingSession.audioVideo.removeContentShareObserver(resources.contentShareObserver);
  void resources.meetingSession.audioVideo.stopContentShare();
  resources.meetingSession.audioVideo.stop();
  void resources.meetingSession.destroy();
  if (stopTracks) {
    resources.displayStream.getTracks().forEach((track) => track.stop());
    resources.microphoneStream?.getTracks().forEach((track) => track.stop());
  }
}

export function LiveSessionManager({
  initialSession,
}: Readonly<{ initialSession: LiveSession | null }>) {
  const resourcesRef = useRef<BroadcastResources | null>(null);
  const broadcastRecoveringRef = useRef(false);
  const transcriptionReconnectAttemptsRef = useRef(0);
  const transcriptionReconnectingRef = useRef(false);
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
    broadcastRecoveringRef.current = false;
    transcriptionReconnectingRef.current = false;
    disposeBroadcastResources(resources, true);
  };

  useEffect(() => {
    void csrfHeader()
      .then((headers) => {
        csrfHeadersRef.current = headers;
      })
      .catch(() => undefined);

    return () => {
      const resources = resourcesRef.current;
      if (!resources) return;

      resourcesRef.current = null;
      broadcastRecoveringRef.current = false;
      transcriptionReconnectingRef.current = false;
      disposeBroadcastResources(resources, true);
    };
  }, []);

  const canStart = activeSession
    ? !saving
    : sessionName.trim().length > 0 &&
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

  const requestResumeSession = async (sessionSlug: string) => {
    const csrf = csrfHeadersRef.current ?? (await csrfHeader());
    csrfHeadersRef.current = csrf;
    return request<LiveSessionStart>(
      `/api/admin/live-sessions/${encodeURIComponent(sessionSlug)}/resume`,
      { method: "POST", headers: csrf },
    );
  };

  const retryTranscription = async (failedPeer: RTCPeerConnection) => {
    const resources = resourcesRef.current;
    if (
      !resources ||
      resources.transcriptionPeer !== failedPeer ||
      !resources.microphoneStream ||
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
    if (
      !activeResources ||
      activeResources.transcriptionPeer !== failedPeer ||
      !activeResources.microphoneStream
    ) {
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

  async function connectBroadcast(
    liveSession: LiveSessionStart,
    displayStream: MediaStream,
    microphoneStream: MediaStream | null,
  ) {
    const meetingSession = await createMeetingSession(
      liveSession.chime,
      "LivePresenter",
    );
    const contentStream = new MediaStream(
      displayStream.getTracks().map((track) => track.clone()),
    );
    let resources: BroadcastResources | null = null;
    const audioVideoObserver: AudioVideoObserver = {
      audioVideoDidStartConnecting: (reconnecting) => {
        if (reconnecting && resourcesRef.current === resources) {
          setError("화면 전송 연결을 복구하고 있습니다.");
        }
      },
      audioVideoDidStart: () => {
        if (resourcesRef.current === resources) setError("");
      },
      audioVideoDidStop: () => {
        if (resources && resourcesRef.current === resources) {
          void recoverBroadcast(resources);
        }
      },
    };
    const contentShareObserver: ContentShareObserver = {
      contentShareDidStop: () => {
        if (
          resources &&
          resourcesRef.current === resources &&
          displayStream.getVideoTracks()[0]?.readyState === "live"
        ) {
          void recoverBroadcast(resources);
        }
      },
    };

    meetingSession.audioVideo.addObserver(audioVideoObserver);
    meetingSession.audioVideo.addContentShareObserver(contentShareObserver);
    try {
      meetingSession.audioVideo.start();
      await meetingSession.audioVideo.startContentShare(contentStream);
    } catch (error) {
      meetingSession.audioVideo.removeObserver(audioVideoObserver);
      meetingSession.audioVideo.removeContentShareObserver(contentShareObserver);
      void meetingSession.audioVideo.stopContentShare();
      meetingSession.audioVideo.stop();
      void meetingSession.destroy();
      contentStream.getTracks().forEach((track) => track.stop());
      throw error;
    }

    resources = {
      audioVideoObserver,
      contentShareObserver,
      displayStream,
      microphoneStream,
      meetingSession,
      sessionSlug: liveSession.sessionSlug,
      transcriptionPeer: null,
    };
    resourcesRef.current = resources;
    return resources;
  }

  async function recoverBroadcast(failedResources: BroadcastResources) {
    if (
      broadcastRecoveringRef.current ||
      resourcesRef.current !== failedResources ||
      failedResources.displayStream.getVideoTracks()[0]?.readyState !== "live"
    ) {
      return;
    }

    broadcastRecoveringRef.current = true;
    transcriptionReconnectingRef.current = false;
    disposeBroadcastResources(failedResources, false);
    setError("화면 전송 연결을 복구하고 있습니다.");

    try {
      for (
        let attempt = 0;
        attempt < MAX_BROADCAST_RECOVERY_ATTEMPTS;
        attempt += 1
      ) {
        if (
          resourcesRef.current !== failedResources ||
          failedResources.displayStream.getVideoTracks()[0]?.readyState !== "live"
        ) {
          return;
        }

        if (attempt > 0) {
          await new Promise((resolve) =>
            setTimeout(
              resolve,
              Math.min(
                BROADCAST_RECOVERY_DELAY_MS * 2 ** (attempt - 1),
                15_000,
              ),
            ),
          );
        }

        try {
          const resumedSession = await requestResumeSession(
            failedResources.sessionSlug,
          );
          const recoveredResources = await connectBroadcast(
            resumedSession,
            failedResources.displayStream,
            failedResources.microphoneStream,
          );
          setActiveSession(resumedSession);
          setError("");

          if (recoveredResources.microphoneStream) {
            try {
              const csrf = csrfHeadersRef.current ?? (await csrfHeader());
              csrfHeadersRef.current = csrf;
              recoveredResources.transcriptionPeer = await connectTranscription(
                recoveredResources.microphoneStream,
                recoveredResources.meetingSession,
                recoveredResources.sessionSlug,
                csrf,
              );
            } catch {
              setError(
                "화면 전송은 복구되었지만 실시간 음성 전사를 연결하지 못했습니다.",
              );
            }
          }
          return;
        } catch {
          // Retry with a fresh presenter attendee while the capture stream is alive.
        }
      }

      if (resourcesRef.current === failedResources) {
        setError(
          "화면 전송을 자동 복구하지 못했습니다. 화면 공유 다시 시작을 눌러주세요.",
        );
      }
    } finally {
      broadcastRecoveringRef.current = false;
    }
  }

  const startSession = async () => {
    if (!canStart) return;

    setSaving(true);
    setError("");
    transcriptionReconnectAttemptsRef.current = 0;
    let displayStream: MediaStream | null = null;
    let microphoneStream: MediaStream | null = null;
    let microphoneWarning = "";

    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        throw new Error("이 브라우저에서는 화면 공유를 사용할 수 없습니다.");
      }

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

      try {
        microphoneStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: {
            autoGainControl: true,
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
      } catch {
        microphoneWarning =
          "마이크를 사용할 수 없어 화면만 전송합니다. 실시간 음성 전사는 제공되지 않습니다.";
      }

      const csrf = await csrfHeader();
      csrfHeadersRef.current = csrf;
      const liveSession = activeSession
        ? await requestResumeSession(activeSession.sessionSlug)
        : await request<LiveSessionStart>("/api/admin/live-sessions/start", {
            method: "POST",
            headers: { "Content-Type": "application/json", ...csrf },
            body: JSON.stringify({ sessionName, presenterName, password }),
          });
      setActiveSession(liveSession);
      setSessionName(liveSession.sessionName);
      setPresenterName(liveSession.presenterName);

      const previousResources = resourcesRef.current;
      const resources = await connectBroadcast(
        liveSession,
        displayStream,
        microphoneStream,
      );
      if (previousResources && previousResources !== resources) {
        disposeBroadcastResources(previousResources, true);
      }
      videoTrack.addEventListener(
        "ended",
        () => {
          stopBrowserMedia();
          setError(
            "화면 공유가 중지되었습니다. 다시 연결하려면 발표 시작을 눌러주세요.",
          );
        },
        { once: true },
      );

      if (microphoneStream) {
        try {
          resources.transcriptionPeer = await connectTranscription(
            microphoneStream,
            resources.meetingSession,
            liveSession.sessionSlug,
            csrf,
          );
        } catch {
          microphoneWarning =
            "화면은 전송 중이지만 실시간 음성 전사를 연결하지 못했습니다.";
        }
      }
      setError(microphoneWarning);
    } catch (caught) {
      const resources = resourcesRef.current;
      if (resources?.displayStream === displayStream) {
        stopBrowserMedia();
      } else {
        displayStream?.getTracks().forEach((track) => track.stop());
        microphoneStream?.getTracks().forEach((track) => track.stop());
      }
      if (caught instanceof DOMException && caught.name === "NotAllowedError") {
        setError("화면 공유 권한이 허용되지 않았습니다.");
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
      <div className="flex flex-col">
        <label className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]" htmlFor="live-session-name">
          라이브세션 이름
        </label>
        <input
          className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
          id="live-session-name"
          name="sessionName"
          onChange={(event) => setSessionName(event.target.value)}
          type="text"
          value={sessionName}
        />
      </div>
      <div className="flex flex-col">
        <label className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]" htmlFor="live-presenter-name">
          발표자 이름
        </label>
        <input
          className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
          id="live-presenter-name"
          name="presenterName"
          onChange={(event) => setPresenterName(event.target.value)}
          type="text"
          value={presenterName}
        />
      </div>
      <div className="flex flex-col">
        <label className="text-[14px] font-medium leading-5 text-[#0d0d0d] [word-break:keep-all]" htmlFor="live-password">
          비밀번호
        </label>
        <input
          className="mt-2.5 h-12 w-full rounded-lg border border-[rgba(13,13,13,0.18)] bg-white px-3.5 py-0 text-[15px] leading-6 text-[#0d0d0d] outline-0 transition-colors duration-150 placeholder:text-[rgba(13,13,13,0.34)] focus:border-[#0d0d0d]"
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
          className="inline-flex h-12 min-w-[132px] cursor-pointer items-center justify-center self-start rounded-full border-0 bg-[#0d0d0d] px-8 text-[15px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-[#3c3c3c] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canStart}
          type="submit"
        >
          {saving
            ? "처리 중"
            : activeSession
              ? "화면 공유 다시 시작"
              : "발표 시작"}
        </button>
        <button
          className="inline-flex h-12 min-w-[132px] cursor-pointer items-center justify-center rounded-full border border-[rgba(13,13,13,0.18)] bg-white px-8 text-[15px] font-semibold leading-6 text-[#0d0d0d] transition-colors duration-150 hover:bg-[rgba(13,13,13,0.04)] disabled:cursor-not-allowed disabled:opacity-40"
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
