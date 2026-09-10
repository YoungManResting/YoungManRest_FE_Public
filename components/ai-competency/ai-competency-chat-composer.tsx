"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

import styles from "./ai-competency-chat-composer.module.css";

const ANIMALS = ["🐱", "🐶", "🐰", "🦊", "🐼", "🐨", "🦁", "🐯"];
const USER_NAMES = ["유저1", "유저2"];
const REPLIES = [
  "좋은 결과 있길 바라요!",
  "함께 화이팅해요!",
  "저도 연습 중이에요.",
  "클리어 축하해요!",
];

type ChatMessage = {
  animal: string;
  id: string;
  nickname: string;
  role: "other" | "user";
  text: string;
};

function randomItem<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function createMessage(role: ChatMessage["role"], text: string): ChatMessage {
  return {
    animal: randomItem(ANIMALS),
    id: `${Date.now()}-${Math.random()}`,
    nickname: role === "user" ? "나" : randomItem(USER_NAMES),
    role,
    text,
  };
}

export function AiCompetencyChatComposer() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyTimeoutsRef = useRef(new Set<number>());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    const replyTimeouts = replyTimeoutsRef.current;

    return () => {
      replyTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  function sendMessage() {
    const text = message.trim();
    if (!text) return;

    setMessages((current) => [...current, createMessage("user", text)]);
    setMessage("");

    const timeoutId = window.setTimeout(() => {
      replyTimeoutsRef.current.delete(timeoutId);
      setMessages((current) => [...current, createMessage("other", randomItem(REPLIES))]);
    }, 700);
    replyTimeoutsRef.current.add(timeoutId);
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
              className={chat.role === "user" ? "flex items-end justify-end gap-1.5" : "flex items-end gap-1.5"}
            >
              {chat.role === "other" && <span className="text-lg leading-none">{chat.animal}</span>}
              <div className={`flex max-w-[78%] flex-col ${chat.role === "user" ? "items-end" : "items-start"}`}>
                <span className="mb-0.5 px-1 text-[13px] font-semibold leading-none text-code-faint">{chat.nickname}</span>
                <p
                  className={`break-words rounded-2xl px-3 py-1.5 text-[12px] leading-4 ${
                    chat.role === "user"
                      ? "rounded-br-md bg-accent text-white"
                      : "rounded-bl-md bg-code-raised text-code-fg"
                  }`}
                >
                  {chat.text}
                </p>
              </div>
              {chat.role === "user" && <span className="text-lg leading-none">{chat.animal}</span>}
            </div>
          ))}
          <div ref={messagesEndRef} />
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
            aria-label="메시지 전송"
            disabled={!message.trim()}
            className={`${styles.sendButton} absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full text-white disabled:text-code-faint`}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
