"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import { AdminDataTable } from "@/components/admin/admin-data-table";
type Topic = {
  id: number;
  title: string;
  createdAt: string;
  completed: boolean;
};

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

export function WhatIsTopicComposer() {
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState<Topic[]>([]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = topic.trim();
    if (!title) return;

    setTopics((currentTopics) => [
      {
        id: Date.now(),
        title,
        createdAt: formatDateTime(new Date()),
        completed: false,
      },
      ...currentTopics,
    ]);
    setTopic("");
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
          maxLength={100}
          placeholder="토픽을 입력해 보세요."
          className="h-9 w-full rounded-full border border-[#e5e8eb] bg-white px-3 pr-10 text-sm text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
        />
        <button
          type="submit"
          aria-label="토픽 추가"
          className="absolute right-3 top-1/2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center text-[#6b7684]"
        >
          <Search aria-hidden="true" className="size-5" />
        </button>
      </form>

      <div className="mt-10">
        <AdminDataTable
          columns={[
            { label: "토픽" },
            { label: "날짜", className: "w-40 whitespace-nowrap" },
            { label: "완료", className: "w-24 whitespace-nowrap" },
          ]}
          emptyMessage="표시할 토픽이 없습니다."
          fixedLayout
          renderCells={(item) => [item.title, item.createdAt, item.completed ? "완료" : "미완료"]}
          rows={topics}
        />
      </div>
    </>
  );
}
