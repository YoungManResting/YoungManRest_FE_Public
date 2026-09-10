"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import Image from "next/image";
import { ApiError } from "@/lib/api-client";
import { avatarSource, sendChatMessage } from "@/lib/ai-competency/community-api";
import type { useAiCommunity } from "./use-ai-community";

import styles from "./ai-competency-chat-composer.module.css";

export function AiCompetencyChatComposer({ community }: { community: ReturnType<typeof useAiCommunity> }) {
  const [message, setMessage] = useState("");
  const { messages, viewer } = community;
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const pending = useRef<{ id: string; content: string } | null>(null);
  const inFlight = useRef(false);
  const retryAt = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function sendMessage() {
    const text = message.trim();
    if (!text || !viewer || inFlight.current) return;
    if ([...text].length > 300) { setSendError("메시지는 300자까지 입력할 수 있습니다."); return; }
    if (Date.now() < retryAt.current) {
      setSendError(`${Math.ceil((retryAt.current - Date.now()) / 1000)}초 후 다시 보내주세요.`);
      return;
    }
    if (pending.current?.content !== text) pending.current = { id: crypto.randomUUID(), content: text };
    inFlight.current = true;
    setSending(true);
    setSendError(null);
    try {
      const saved = await sendChatMessage(pending.current.id, text);
      community.addMessage(saved);
      pending.current = null;
      setMessage("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        const seconds = error.retryAfterSeconds ?? 3;
        retryAt.current = Date.now() + seconds * 1000;
        setSendError(`${seconds}초 후 다시 보내주세요.`);
      } else {
        setSendError(error instanceof Error ? error.message : "메시지 전송에 실패했습니다.");
      }
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <div className="absolute inset-0 min-h-0">
      <section
        aria-label="AI 역량검사 채팅 메시지"
        aria-live="polite"
        className={`${styles.scrollArea} absolute inset-0 overflow-y-auto px-5 pt-3 sm:px-12`}
      >
        <div className="flex min-h-full flex-col justify-end gap-2 pb-16">
          {messages.map((chat) => (
            <div
              key={chat.id}
              className={chat.actorKey === viewer?.actorKey ? "flex items-end justify-end gap-1.5" : "flex items-end gap-1.5"}
            >
              {chat.actorKey !== viewer?.actorKey && <Image alt="" src={avatarSource(chat.avatarNumber)} width={28} height={28} className="size-7 rounded-full" />}
              <div className={`flex max-w-[78%] flex-col ${chat.actorKey === viewer?.actorKey ? "items-end" : "items-start"}`}>
                <span className="mb-0.5 px-1 text-[13px] font-semibold leading-none text-code-faint">{chat.displayName}</span>
                <p
                  className={`break-words rounded-2xl px-3 py-1.5 text-[12px] leading-4 ${
                    chat.actorKey === viewer?.actorKey
                      ? "rounded-br-md bg-accent text-white"
                      : "rounded-bl-md bg-code-raised text-code-fg"
                  }`}
                >
                  {chat.content}
                </p>
              </div>
              {chat.actorKey === viewer?.actorKey && <Image alt="" src={avatarSource(chat.avatarNumber)} width={28} height={28} className="size-7 rounded-full" />}
            </div>
          ))}
          <div ref={messagesEndRef} />
          {(sendError || community.error) && (
            <p role="status" className="text-xs text-code-dim">
              {sendError || community.error}{" "}
              {community.error && <button type="button" onClick={community.retry} className="underline">다시 연결</button>}
            </p>
          )}
        </div>
      </section>
      <form
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-px pt-12 sm:px-12"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <div className="pointer-events-auto relative mx-auto w-1/2">
          <label className="sr-only" htmlFor="ai-competency-chat-message">
            AI 역량검사 채팅 메시지 입력
          </label>
          <textarea
            id="ai-competency-chat-message"
            placeholder="다른 사용자에게 불편을 줄 수 있는 메세지는 지양해주세요"
            rows={1}
            value={message}
            disabled={sending || !viewer}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              sendMessage();
            }}
            className={`${styles.input} ${styles.liquidGlass} block min-h-12 w-full resize-none overflow-y-auto rounded-[26px] px-4 py-3 pr-[52px] text-[13px] leading-5 text-code-fg outline-none placeholder:text-code-faint`}
          />
          <button
            type="submit"
            aria-label={sending ? "전송 중" : sendError ? "메시지 다시 전송" : "메시지 전송"}
            disabled={!message.trim() || sending || !viewer}
            className={`${styles.sendButton} absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full text-white disabled:text-code-faint`}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
