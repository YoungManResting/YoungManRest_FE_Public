"use client";

import { type FormEvent, useState } from "react";
import { Send } from "lucide-react";

const INITIAL_COMMENTS = [
  {
    id: 1,
    author: "원석",
    content: "이분 탐색 풀이에서 mid 계산 방식이 깔끔하네요.",
    time: "5분 전",
  },
  {
    id: 2,
    author: "영민",
    content: "경계값 테스트 케이스도 추가해 보면 좋겠습니다.",
    time: "2분 전",
  },
];

export function BottomPanel() {
  const [open, setOpen] = useState(true);
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [comment, setComment] = useState("");

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = comment.trim();
    if (!content) return;

    setComments((prev) => [
      ...prev,
      {
        id: Date.now(),
        author: "정지혁",
        content,
        time: "방금",
      },
    ]);
    setComment("");
  };

  return (
    <div
      className={`flex shrink-0 flex-col border-t border-code-border bg-code-bg ${
        open ? "h-52 sm:h-56" : "h-8"
      }`}
    >
      <div className="flex h-8 shrink-0 items-center gap-4 px-4 text-[11px] uppercase tracking-[0.1em]">
        <button
          type="button"
          aria-pressed={open}
          onClick={() => setOpen(true)}
          className={`pb-1.5 pt-2 transition-colors ${
            open
              ? "border-b border-code-fg text-code-fg"
              : "text-code-faint hover:text-code-dim"
          }`}
        >
          댓글
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="ml-auto px-1 text-[13px] leading-none text-code-faint transition-colors hover:text-code-fg"
        >
          <span aria-hidden="true">{open ? "⌄" : "⌃"}</span>
          <span className="sr-only">패널 {open ? "접기" : "펼치기"}</span>
        </button>
      </div>

      {open && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="thin-scroll min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-2">
            {comments.map((item) => (
              <article
                key={item.id}
                className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-code-hover/40"
              >
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-[10.5px] font-semibold text-accent-soft"
                >
                  {item.author.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[12px] font-semibold text-code-fg">
                      {item.author}
                    </span>
                    <time className="text-[10px] text-code-faint">
                      {item.time}
                    </time>
                  </div>
                  <p className="mt-0.5 text-[12px] leading-5 text-code-dim">
                    {item.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <form
            onSubmit={submitComment}
            className="flex shrink-0 items-center gap-2 border-t border-code-border px-4 py-2"
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">댓글 작성</span>
              <input
                type="text"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="스터디원에게 댓글을 남겨보세요"
                className="h-8 w-full rounded-full border border-code-border bg-code-panel px-3 text-[12px] text-code-fg outline-none transition-colors placeholder:text-code-faint focus:border-accent"
              />
            </label>
            <button
              type="submit"
              disabled={!comment.trim()}
              className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 text-[11.5px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
              전송
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
