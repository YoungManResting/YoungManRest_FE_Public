"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { sendScheduleAgentMessage } from "@/lib/study/api";
import type { ScheduleAgentWeek } from "@/lib/study/types";

const MIN_HEIGHT = 48;
const MAX_HEIGHT = 144;

/** 일정 화면 하단에 고정되는 채팅 입력 UI. 전송 연동은 준비 중이다. */
export function ScheduleChatComposer({
  studyGroupId,
  studyGroupName,
  currentWeek,
}: {
  studyGroupId: number;
  studyGroupName: string;
  currentWeek: ScheduleAgentWeek;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const generationRef = useRef(0);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string }[]
  >([]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    input.style.height = "auto";
    const height = Math.min(
      Math.max(input.scrollHeight, MIN_HEIGHT),
      MAX_HEIGHT,
    );
    input.style.height = `${height}px`;
    input.style.overflowY = input.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [message]);

  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function sendMessage() {
    const text = message.trim();
    if (!text || isSending) return;

    const sessionId = sessionIdRef.current ?? crypto.randomUUID();
    const generation = generationRef.current;
    sessionIdRef.current = sessionId;

    setMessages((current) => [...current, { role: "user", text }]);
    setIsOpen(true);
    setMessage("");
    setIsSending(true);

    try {
      const response = await sendScheduleAgentMessage(studyGroupId, {
        sessionId,
        message: text,
        currentWeek,
      });
      if (generation !== generationRef.current) return;
      setMessages((current) => [
        ...current,
        { role: "assistant", text: response.message },
      ]);
    } catch {
      if (generation !== generationRef.current) return;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: "답변을 불러오지 못했습니다. 잠시 후 다시 질문해 주세요.",
        },
      ]);
    } finally {
      if (generation === generationRef.current) setIsSending(false);
    }
  }

  function closeChat() {
    setIsOpen(false);
    setMessages([]);
    setMessage("");
    setIsSending(false);
    sessionIdRef.current = null;
    generationRef.current += 1;
  }

  return (
    <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-code-bg via-code-bg/95 to-transparent px-5 pb-5 pt-12 sm:px-12">
      <div className="pointer-events-auto mx-auto w-full max-w-[760px]">
        {isOpen && (
          <section
            aria-label={`${studyGroupName} 에이전트 채팅`}
            className="mb-3 overflow-hidden rounded-2xl border border-code-border bg-code-panel shadow-[0_12px_32px_rgba(0,0,0,0.32)]"
          >
            <header className="flex h-10 items-center justify-between px-4">
              <h2 className="text-[13px] font-semibold text-code-fg">
                {studyGroupName} agents
              </h2>
              <button
                type="button"
                aria-label="채팅 닫기"
                onClick={closeChat}
                className="flex size-6 items-center justify-center rounded text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </header>
            <div className="thin-scroll flex h-[260px] flex-col gap-3 overflow-y-auto px-4 py-3">
              {messages.length === 0 ? (
                <p className="my-auto text-center text-[12px] text-code-faint">
                  일정에 관해 무엇이든 물어보세요.
                </p>
              ) : (
                messages.map((chat, index) => (
                  <div
                    key={`${chat.role}-${index}`}
                    className={
                      chat.role === "user"
                        ? "flex justify-end"
                        : "flex items-start gap-2"
                    }
                  >
                    {chat.role === "assistant" && (
                      <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-code-border bg-code-bg">
                        <Image
                          src="/images/brand/rested-header-logo.svg"
                          alt="쉬었음 에이전트"
                          width={16}
                          height={16}
                          className="h-4 w-4"
                        />
                      </span>
                    )}
                    <div
                      className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-[12px] leading-5 ${
                        chat.role === "user"
                          ? "rounded-br-md bg-accent text-white"
                          : "rounded-bl-md bg-code-raised text-code-fg [&_a]:text-accent-soft [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-code-bg [&_code]:px-1 [&_code]:font-mono [&_code]:text-[11px] [&_h1]:mb-2 [&_h1]:text-[16px] [&_h1]:font-semibold [&_h2]:mb-1.5 [&_h2]:text-[14px] [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:text-[13px] [&_h3]:font-semibold [&_li]:ml-4 [&_ol]:list-decimal [&_ol]:space-y-0.5 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-code-bg [&_pre]:p-2 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:list-disc [&_ul]:space-y-0.5"
                      }`}
                    >
                      {chat.role === "assistant" ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {chat.text}
                        </ReactMarkdown>
                      ) : (
                        chat.text
                      )}
                    </div>
                  </div>
                ))
              )}
              {isSending && (
                <p className="text-[12px] text-code-faint">일정을 확인하고 있어요…</p>
              )}
              <div ref={messagesEndRef} />
            </div>
          </section>
        )}
        <div className="relative">
          <textarea
            ref={inputRef}
            aria-label="스터디 채팅 메시지 입력"
            placeholder="AI 에이전트에게 무엇이든 물어보세요."
            rows={1}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              void sendMessage();
            }}
            className="block min-h-12 max-h-36 w-full resize-none rounded-[26px] border border-accent-soft/80 bg-code-panel px-4 py-3 pr-[52px] text-[13px] leading-5 text-code-fg shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_12px_rgba(77,170,252,0.45)] outline-none transition-shadow placeholder:text-code-faint focus:border-accent-soft focus:shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_16px_rgba(77,170,252,0.65)]"
          />
          <button
            type="button"
            aria-label="메시지 전송"
            disabled={!message.trim() || isSending}
            onClick={() => void sendMessage()}
            className="absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-soft disabled:bg-code-hover disabled:text-code-faint"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 px-1 text-center text-[11px] text-code-faint">
          AI는 실수할 수 있습니다. 중요한 내용은 직접 확인해주세요.
        </p>
      </div>
    </footer>
  );
}
