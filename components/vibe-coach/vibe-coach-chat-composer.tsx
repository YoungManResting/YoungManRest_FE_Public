"use client";

import { ArrowUp } from "lucide-react";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sendVibeCoachMessage } from "@/lib/vibe-coach/api";

const MIN_HEIGHT = 48;
const MAX_HEIGHT = 144;

/** 바이브 코치 우측 패널 하단에 고정되는 채팅 입력 목업. */
export function VibeCoachChatComposer({ problemId }: { problemId: number }) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<
    {
      id: number;
      role: "user" | "assistant";
      text: string;
      evaluation?: string;
      score?: number;
    }[]
  >([]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;

    input.style.height = "auto";
    const height = Math.min(Math.max(input.scrollHeight, MIN_HEIGHT), MAX_HEIGHT);
    input.style.height = `${height}px`;
    input.style.overflowY = input.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [message]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    const latest = messages.at(-1);
    if (latest?.role !== "assistant" || latest.score === undefined || latest.score < 50) return;

    let cancelled = false;
    const end = Date.now() + 1800;
    void import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;

      const timer = window.setInterval(() => {
        confetti({
          particleCount: 8,
          angle: 60,
          spread: 70,
          origin: { x: 0, y: 0.65 },
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 8,
          angle: 120,
          spread: 70,
          origin: { x: 1, y: 0.65 },
          disableForReducedMotion: true,
        });
        if (Date.now() >= end) window.clearInterval(timer);
      }, 180);
    });

    return () => {
      cancelled = true;
    };
  }, [messages]);

  async function sendMessage() {
    const text = message.trim();
    if (!text || isSending) return;

    const messageId = Date.now();
    setMessages((current) => [...current, { id: messageId, role: "user", text }]);
    setMessage("");
    setError(null);
    setIsSending(true);

    try {
      const response = await sendVibeCoachMessage({ problemId, message: text, conversationId });
      setConversationId(response.conversationId);
      setMessages((current) => [
        ...current,
        {
          id: messageId + 1,
          role: "assistant",
          text: response.answer,
          evaluation: response.evaluation,
          score: response.score,
        },
      ]);
    } catch {
      setError("AI 에이전트가 응답하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <div className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.map((chat) =>
          chat.role === "user" ? (
            <div key={chat.id} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#3182f6] px-3 py-2 text-[13px] leading-5 text-white">
                {chat.text}
              </p>
            </div>
          ) : (
            <div key={chat.id} className="flex items-start gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e4e5e6] bg-white">
                <Image
                  src="/images/brand/rested-header-logo.svg"
                  alt="쉬었음 AI 에이전트"
                  width={16}
                  height={16}
                  className="size-4"
                />
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-[#f2f4f6] px-3 py-2 text-[13px] leading-5 text-[#4e5968]">
                <div className="break-words [&_code]:rounded [&_code]:bg-white [&_code]:px-1 [&_code]:font-mono [&_code]:text-[12px] [&_h1]:mb-2 [&_h1]:text-[16px] [&_h1]:font-semibold [&_h2]:mb-1.5 [&_h2]:text-[14px] [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:text-[13px] [&_h3]:font-semibold [&_li]:ml-4 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_p+p]:mt-3 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-white [&_pre]:p-2 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:space-y-1">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: ({ children, href }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#2574c7] underline underline-offset-2"
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {chat.text}
                  </ReactMarkdown>
                </div>
                {chat.evaluation && (
                  <div className="mt-3 border-t border-[#e5e8eb] pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[11px] font-semibold text-[#3182f6]">프롬프트 피드백</p>
                      {chat.score !== undefined && (
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#3182f6]">
                          {chat.score}점
                        </span>
                      )}
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-[#6b7684]">
                      {chat.evaluation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ),
        )}
        {isSending && (
          <p className="text-center text-[12px] text-[#999999]">AI 에이전트가 답변을 작성하고 있어요.</p>
        )}
        <div ref={messagesEndRef} />
      </div>

      <footer className="shrink-0 border-t border-[#e4e5e6] bg-white px-3 pb-3 pt-4">
        <div className="relative">
          <textarea
            ref={inputRef}
            aria-label="바이브 코치 채팅 메시지 입력"
            placeholder="프롬포트를 입력해보세요"
            rows={1}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              void sendMessage();
            }}
            className="block min-h-12 max-h-36 w-full resize-none rounded-[26px] border border-[#0063c1]/80 bg-white px-4 py-3 pr-[52px] text-[13px] leading-5 text-[#202020] shadow-[inset_0_1px_3px_rgba(0,0,0,0.08),0_0_12px_rgba(0,99,193,0.2)] outline-none placeholder:text-[#999999] focus:border-[#0063c1] focus:shadow-[inset_0_1px_3px_rgba(0,0,0,0.08),0_0_16px_rgba(0,99,193,0.3)]"
          />
          <button
            type="button"
            aria-label="메시지 전송"
            disabled={!message.trim() || isSending}
            onClick={() => void sendMessage()}
            className="absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-[#3182f6] text-white transition-colors hover:bg-[#2574c7] disabled:bg-[#f2f3f4] disabled:text-[#999999]"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-xs text-[#d92d20]">{error}</p>}
      </footer>
    </>
  );
}
