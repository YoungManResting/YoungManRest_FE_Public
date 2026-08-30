"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, File, MessageCircleMore } from "lucide-react";
import Image from "next/image";

import { getSourceCodeMemo, updateSourceCodeMemo } from "@/lib/study/api";
import type { SourceCodeMemo as SourceCodeMemoValue } from "@/lib/study/types";

const EMPTY_MEMO: SourceCodeMemoValue = {
  timeComplexity: "",
  spaceComplexity: "",
  approach: "",
  keyIdea: "",
};

const MESSAGE_COMPOSER_MIN_HEIGHT = 48;
const MESSAGE_COMPOSER_MAX_HEIGHT = 144;

type MockMessage = {
  role: "user" | "other";
  text: string;
  sentAt: Date;
};

function formatMessageTime(sentAt: Date) {
  const hour = sentAt.getHours();
  const minute = String(sentAt.getMinutes()).padStart(2, "0");
  const period = hour < 12 ? "오전" : "오후";
  const displayHour = String(hour % 12 || 12).padStart(2, "0");

  return `${period} ${displayHour}:${minute}`;
}

export function SourceCodeMemo({
  studyGroupId,
  sourceCodeId,
  editable,
  activeTab,
  onActiveTabChange,
  mockOtherNickname,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  editable: boolean;
  activeTab: "memo" | "messages";
  onActiveTabChange: (tab: "memo" | "messages") => void;
  mockOtherNickname: string;
}) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MockMessage[]>([]);
  const [memo, setMemo] = useState<SourceCodeMemoValue>(EMPTY_MEMO);
  const [isLoading, setIsLoading] = useState(true);
  const [saveError, setSaveError] = useState(false);
  const latestMemo = useRef<SourceCodeMemoValue>(EMPTY_MEMO);
  const isDirty = useRef(false);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyTimersRef = useRef<number[]>([]);

  useEffect(() => {
    let active = true;

    void getSourceCodeMemo(studyGroupId, sourceCodeId)
      .then((nextMemo) => {
        if (!active) return;
        latestMemo.current = nextMemo;
        setMemo(nextMemo);
      })
      .catch(() => {
        if (!active) return;
        latestMemo.current = EMPTY_MEMO;
        setMemo(EMPTY_MEMO);
        setSaveError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sourceCodeId, studyGroupId]);

  useLayoutEffect(() => {
    const input = messageInputRef.current;
    if (!input) return;

    input.style.height = "auto";
    const height = Math.min(
      Math.max(input.scrollHeight, MESSAGE_COMPOSER_MIN_HEIGHT),
      MESSAGE_COMPOSER_MAX_HEIGHT,
    );
    input.style.height = `${height}px`;
    input.style.overflowY =
      input.scrollHeight > MESSAGE_COMPOSER_MAX_HEIGHT ? "auto" : "hidden";
  }, [message]);

  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(
    () => () => {
      replyTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const updateMemo = (change: Partial<SourceCodeMemoValue>) => {
    const nextMemo = { ...latestMemo.current, ...change };
    latestMemo.current = nextMemo;
    isDirty.current = true;
    setMemo(nextMemo);
    return nextMemo;
  };

  const saveMemo = async (memoToSave = latestMemo.current) => {
    if (!editable || !isDirty.current) return;

    isDirty.current = false;
    setSaveError(false);
    try {
      const savedMemo = await updateSourceCodeMemo(
        studyGroupId,
        sourceCodeId,
        memoToSave,
      );
      if (latestMemo.current === memoToSave) {
        latestMemo.current = savedMemo;
        setMemo(savedMemo);
      }
    } catch {
      isDirty.current = true;
      setSaveError(true);
    }
  };

  const sendMessage = () => {
    const text = message.trim();
    if (!text) return;

    setMessages((current) => [
      ...current,
      { role: "user", text, sentAt: new Date() },
    ]);
    setMessage("");

    const replyTimer = window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { role: "other", text: "안녕", sentAt: new Date() },
      ]);
      replyTimersRef.current = replyTimersRef.current.filter(
        (timer) => timer !== replyTimer,
      );
    }, 400);
    replyTimersRef.current.push(replyTimer);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-9 shrink-0 items-center border-b border-code-border bg-code-panel px-3 text-code-dim">
        <button
          type="button"
          aria-label="메모"
          aria-pressed={activeTab === "memo"}
          onClick={() => onActiveTabChange("memo")}
          className={`flex h-full items-center px-3 transition-colors hover:bg-code-raised hover:text-code-fg focus-visible:outline-none ${
            activeTab === "memo"
              ? "bg-code-bg text-code-fg"
              : "text-code-dim"
          }`}
        >
          <File aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          aria-label="메시지"
          aria-pressed={activeTab === "messages"}
          onClick={() => onActiveTabChange("messages")}
          className={`flex h-full items-center px-3 transition-colors hover:bg-code-raised hover:text-code-fg focus-visible:outline-none ${
            activeTab === "messages"
              ? "bg-code-bg text-code-fg"
              : "text-code-dim"
          }`}
        >
          <MessageCircleMore aria-hidden="true" className="size-4" />
        </button>
      </header>

      {activeTab === "messages" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
            {messages.map((chat, index) => (
              <div
                key={`${chat.role}-${index}`}
                className={
                  chat.role === "user"
                    ? "mb-3 flex items-end justify-end gap-1.5"
                    : "mb-3 flex items-end gap-1.5"
                }
              >
                {chat.role === "user" && (
                  <MessageTime sentAt={chat.sentAt} />
                )}
                {chat.role === "other" && (
                  <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-code-border bg-code-bg">
                    <Image
                      src="/images/brand/rested-header-logo.svg"
                      alt={mockOtherNickname}
                      width={16}
                      height={16}
                      className="h-4 w-4"
                    />
                  </span>
                )}
                {chat.role === "other" ? (
                  <div className="min-w-0 max-w-[78%]">
                    <p className="mb-1 text-[11px] text-code-faint">
                      {mockOtherNickname}
                    </p>
                    <p className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-code-raised px-3 py-2 text-[12px] leading-5 text-code-fg">
                      {chat.text}
                    </p>
                  </div>
                ) : (
                  <p className="max-w-[78%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3 py-2 text-[12px] leading-5 text-white">
                    {chat.text}
                  </p>
                )}
                {chat.role === "other" && (
                  <MessageTime sentAt={chat.sentAt} />
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <footer className="bg-gradient-to-t from-code-bg via-code-bg/95 to-transparent px-3 pb-3 pt-12">
            <div className="relative">
              <textarea
                ref={messageInputRef}
                aria-label="스터디 채팅 메시지 입력"
                placeholder="메시지를 입력하세요."
                rows={1}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key !== "Enter" ||
                    event.shiftKey ||
                    event.nativeEvent.isComposing
                  ) {
                    return;
                  }
                  event.preventDefault();
                  sendMessage();
                }}
                className="block min-h-12 max-h-36 w-full resize-none rounded-[26px] border border-accent-soft/80 bg-code-panel px-4 py-3 pr-[52px] text-[13px] leading-5 text-code-fg shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_12px_rgba(77,170,252,0.45)] outline-none transition-shadow placeholder:text-code-faint focus:border-accent-soft focus:shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_16px_rgba(77,170,252,0.65)]"
              />
              <button
                type="button"
                aria-label="메시지 전송"
                disabled={!message.trim()}
                onClick={sendMessage}
                className="absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-soft disabled:bg-code-hover disabled:text-code-faint"
              >
                <ArrowUp className="size-4" aria-hidden="true" />
              </button>
            </div>
          </footer>
        </div>
      ) : isLoading ? (
        <div className="flex min-h-0 flex-1 items-center justify-center text-[13px] text-code-faint">
          메모를 불러오는 중입니다.
        </div>
      ) : (
        <div className="min-h-0 overflow-y-auto p-3">
          <table className="w-full table-fixed border-collapse border border-code-border text-left font-sans text-[13px]">
            <thead>
              <tr className="border-y border-code-border text-code-dim">
                <th scope="col" className="px-3 py-2 font-medium">
                  시간 복잡도
                </th>
                <th scope="col" className="border-l border-code-border px-3 py-2 font-medium">
                  공간 복잡도
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-3 py-2">
                  <input
                    aria-label="시간 복잡도"
                    value={memo.timeComplexity}
                    disabled={!editable}
                    onChange={(event) => updateMemo({ timeComplexity: event.target.value })}
                    onBlur={() => void saveMemo()}
                    placeholder="예: O(n)"
                    className="w-full bg-transparent font-mono text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </td>
                <td className="border-l border-code-border px-3 py-2">
                  <input
                    aria-label="공간 복잡도"
                    value={memo.spaceComplexity}
                    disabled={!editable}
                    onChange={(event) => updateMemo({ spaceComplexity: event.target.value })}
                    onBlur={() => void saveMemo()}
                    placeholder="예: O(1)"
                    className="w-full bg-transparent font-mono text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </td>
              </tr>
            </tbody>
          </table>

          <MemoField
            label="접근법"
            value={memo.approach}
            editable={editable}
            placeholder="나만의 접근법을 적어보세요"
            onChange={(approach) => updateMemo({ approach })}
            onBlur={saveMemo}
          />
          <MemoField
            label="핵심 아이디어"
            value={memo.keyIdea}
            editable={editable}
            placeholder="문제를 풀 수 있었던 핵심 아이디어는 무엇이었나요?"
            onChange={(keyIdea) => updateMemo({ keyIdea })}
            onBlur={saveMemo}
          />

          {saveError && (
            <p className="mt-2 text-right text-[11px] text-red-400">
              메모를 저장하지 못했습니다. 다시 입력칸을 벗어나면 재시도합니다.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function MessageTime({ sentAt }: { sentAt: Date }) {
  return (
    <time
      dateTime={sentAt.toISOString()}
      className="shrink-0 pb-0.5 text-[10px] text-code-faint"
    >
      {formatMessageTime(sentAt)}
    </time>
  );
}

function MemoField({
  label,
  value,
  editable,
  placeholder,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  editable: boolean;
  placeholder: string;
  onChange: (value: string) => void;
  onBlur: () => Promise<void>;
}) {
  return (
    <table className="mt-3 w-full table-fixed border-collapse border border-code-border text-left font-sans text-[13px]">
      <tbody>
        <tr>
          <th
            scope="col"
            className="bg-code-panel px-3 py-2 text-left font-medium text-code-dim"
          >
            {label}
          </th>
        </tr>
        <tr>
          <td className="border-t border-code-border px-3 py-2">
            <textarea
              aria-label={label}
              value={value}
              disabled={!editable}
              onChange={(event) => onChange(event.target.value)}
              onBlur={() => void onBlur()}
              placeholder={placeholder}
              className="h-[200px] w-full resize-y bg-transparent font-sans leading-5 text-code-fg outline-none placeholder:text-code-line disabled:cursor-not-allowed disabled:opacity-60"
            />
          </td>
        </tr>
      </tbody>
    </table>
  );
}
