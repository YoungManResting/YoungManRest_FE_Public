"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import Link from "next/link";
import { createWhatIsTopic, generateWhatIsArticle, getWhatIsTopics } from "@/lib/what-is/admin-api";
import type { WhatIsTopic } from "@/lib/what-is/types";

const dateTimeFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "2-digit",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function formatDateTime(value: Date) {
  const parts = dateTimeFormatter.formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}.${part("month")}.${part("day")} ${part("hour")}:${part("minute")}`;
}

export function WhatIsTopicComposer({ initialTopics }: { initialTopics: WhatIsTopic[] }) {
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState(initialTopics);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | "create" | null>(null);
  const mutationPending = useRef(false);
  const mutationVersion = useRef(0);
  const generating = topics.some((item) => item.status === "GENERATING");

  useEffect(() => {
    if (!generating) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      const version = mutationVersion.current;
      try {
        const rows = await getWhatIsTopics();
        if (!cancelled && !mutationPending.current && version === mutationVersion.current) setTopics(rows);
      } catch (error) {
        if (!cancelled) setError(error instanceof Error ? error.message : "상태 조회에 실패했습니다.");
      } finally {
        if (!cancelled) timer = setTimeout(poll, 5000);
      }
    }
    timer = setTimeout(poll, 5000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [generating]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic.trim() || mutationPending.current) return;
    mutationPending.current = true;
    mutationVersion.current += 1;
    setBusy("create");
    setError("");
    try {
      const row = await createWhatIsTopic(topic.trim());
      setTopics((rows) => [row, ...rows]);
      setTopic("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "토픽 등록에 실패했습니다.");
    } finally {
      mutationPending.current = false;
      setBusy(null);
    }
  }

  async function generate(id: number) {
    if (mutationPending.current) return;
    mutationPending.current = true;
    mutationVersion.current += 1;
    setBusy(id);
    setError("");
    try {
      const row = await generateWhatIsArticle(id);
      setTopics((rows) => rows.map((item) => item.id === id ? row : item));
    } catch (error) {
      setError(error instanceof Error ? error.message : "생성 시작에 실패했습니다.");
    } finally {
      mutationPending.current = false;
      setBusy(null);
    }
  }

  return (
    <>
      <form className="relative min-w-0" onSubmit={handleSubmit} role="search">
        <label className="sr-only" htmlFor="what-is-topic-composer">
          토픽 입력
        </label>
        <input
          id="what-is-topic-composer"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          type="text"
          enterKeyHint="send"
          maxLength={300}
          placeholder="토픽을 입력해 보세요."
          className="h-9 w-full rounded-full border border-[#e5e8eb] bg-white px-3 pr-10 text-sm text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
        />
        <button
          type="submit"
          aria-label="토픽 추가"
          disabled={busy !== null}
          className="absolute right-3 top-1/2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center text-[#6b7684]"
        >
          <Search aria-hidden="true" className="size-5" />
        </button>
      </form>

      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      <div className="mt-10">
        <AdminDataTable
          columns={[
            { label: "토픽" },
            { label: "날짜", className: "w-40 whitespace-nowrap" },
            { label: "완료", className: "w-24 whitespace-nowrap" },
            { label: "진행", className: "w-24 whitespace-nowrap" },
          ]}
          emptyMessage="표시할 토픽이 없습니다."
          fixedLayout
          renderCells={(item) => [
            <div key="topic">{item.topic}{item.errorMessage && <p className="mt-1 text-xs text-red-600">{item.errorMessage}</p>}</div>,
            formatDateTime(new Date(item.createdAt)),
            item.status === "PUBLISHED" ? "완료" : item.status === "GENERATING" ? "생성 중" : item.status === "FAILED" ? "실패" : "대기",
            item.status === "PUBLISHED" && item.slug ? <Link key="published" className="text-[#3182f6] underline" href={`/what-is/${encodeURIComponent(item.slug)}`}>게시글 보기</Link> : <button
              onClick={() => generate(item.id)}
              disabled={busy !== null || item.status === "GENERATING"}
              className="inline-flex min-h-8 items-center justify-center rounded-md bg-[#3182f6] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#1b64da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3182f6]"
              key="proceed"
              type="button"
            >
              {item.status === "GENERATING" ? "생성 중" : item.status === "FAILED" ? "재시도" : "진행"}
            </button>,
          ]}
          rows={topics}
        />
      </div>
    </>
  );
}
