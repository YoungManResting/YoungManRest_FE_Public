"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ArrowUp } from "lucide-react";

import {
  createSourceCodeComment,
  getSourceCodeComments,
} from "@/lib/study/api";
import type { SourceCodeComment } from "@/lib/study/types";

import { type CollaborationUser, useCollaborationRoom } from "./collaboration";

const MESSAGE_COMPOSER_MIN_HEIGHT = 48;
const MESSAGE_COMPOSER_MAX_HEIGHT = 144;

export function SourceCodeComments({
  studyGroupId,
  sourceCodeId,
  user,
}: {
  studyGroupId: number;
  sourceCodeId: number;
  user: CollaborationUser | null;
}) {
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState<SourceCodeComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sendError, setSendError] = useState(false);
  const userId = user?.userId;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const mergeComments = useCallback((nextComments: SourceCodeComment[]) => {
    setComments((current) => {
      const commentsById = new Map(
        current.map((comment) => [comment.id, comment]),
      );
      nextComments.forEach((comment) => commentsById.set(comment.id, comment));
      return [...commentsById.values()].sort(
        (left, right) =>
          new Date(left.createdAt).getTime() -
          new Date(right.createdAt).getTime(),
      );
    });
  }, []);

  const receiveCommentEvent = useCallback(
    (payload: string) => {
      try {
        const event: unknown = JSON.parse(payload);
        if (!isCommentCreatedEvent(event)) return;
        mergeComments([event.comment]);
      } catch {
        // Invalid stateless messages are ignored; the REST list remains authoritative.
      }
    },
    [mergeComments],
  );

  const { room } = useCollaborationRoom({
    studyGroupId,
    commentSourceCodeId: sourceCodeId,
    user,
    onStateless: receiveCommentEvent,
  });

  const loadComments = useCallback(async () => {
    try {
      const response = await getSourceCodeComments(studyGroupId, sourceCodeId);
      mergeComments(response.comments);
    } catch {
      setSendError(true);
    } finally {
      setIsLoading(false);
    }
  }, [mergeComments, sourceCodeId, studyGroupId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void getSourceCodeComments(studyGroupId, sourceCodeId)
      .then((response) => {
        if (active) mergeComments(response.comments);
      })
      .catch(() => {
        if (active) setSendError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mergeComments, sourceCodeId, studyGroupId, userId]);

  useEffect(() => {
    if (!room) return;
    const refreshComments = () => void loadComments();
    room.provider.on("synced", refreshComments);
    return () => {
      room.provider.off("synced", refreshComments);
    };
  }, [loadComments, room]);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const height = Math.min(
      Math.max(textarea.scrollHeight, MESSAGE_COMPOSER_MIN_HEIGHT),
      MESSAGE_COMPOSER_MAX_HEIGHT,
    );
    textarea.style.height = `${height}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > MESSAGE_COMPOSER_MAX_HEIGHT ? "auto" : "hidden";
  }, [message]);

  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [comments]);

  const sendMessage = async () => {
    const content = message.trim();
    if (!content || !user) return;

    setSendError(false);
    try {
      const comment = await createSourceCodeComment(
        studyGroupId,
        sourceCodeId,
        content,
      );
      mergeComments([comment]);
      room?.provider.sendStateless(
        JSON.stringify({ type: "comment-created", commentId: comment.id }),
      );
      setMessage("");
    } catch {
      setSendError(true);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center text-[13px] text-code-faint">
        메시지를 보려면 로그인해 주세요.
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {isLoading ? (
          <p className="pt-3 text-center text-[12px] text-code-faint">
            메시지를 불러오는 중입니다.
          </p>
        ) : comments.length === 0 ? (
          <p className="pt-3 text-center text-[12px] text-code-faint">
            첫 메시지를 남겨보세요.
          </p>
        ) : (
          comments.map((comment) => {
            const isMine = comment.authorId === user.userId;
            return (
              <div
                key={comment.id}
                className={`mb-3 flex items-end gap-1.5 ${isMine ? "justify-end" : ""}`}
              >
                {isMine && <MessageTime createdAt={comment.createdAt} />}
                {!isMine && (
                  <div className="min-w-0 max-w-[78%]">
                    <p className="mb-1 text-[11px] text-code-faint">
                      {comment.authorNickname}
                    </p>
                    <p className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-code-raised px-3 py-2 text-[12px] leading-5 text-code-fg">
                      {comment.content}
                    </p>
                  </div>
                )}
                {isMine && (
                  <p className="max-w-[78%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-3 py-2 text-[12px] leading-5 text-white">
                    {comment.content}
                  </p>
                )}
                {!isMine && <MessageTime createdAt={comment.createdAt} />}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
      <footer className="bg-gradient-to-t from-code-bg via-code-bg/95 to-transparent px-3 pb-3 pt-12">
        <div className="relative">
          <textarea
            ref={textareaRef}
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
              )
                return;
              event.preventDefault();
              void sendMessage();
            }}
            className="block min-h-12 max-h-36 w-full resize-none rounded-[26px] border border-accent-soft/80 bg-code-panel px-4 py-3 pr-[52px] text-[13px] leading-5 text-code-fg shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_12px_rgba(77,170,252,0.45)] outline-none transition-shadow placeholder:text-code-faint focus:border-accent-soft focus:shadow-[inset_0_1px_3px_rgba(0,0,0,0.16),0_0_16px_rgba(77,170,252,0.65)]"
          />
          <button
            type="button"
            aria-label="메시지 전송"
            disabled={!message.trim()}
            onClick={() => void sendMessage()}
            className="absolute bottom-2 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-soft disabled:bg-code-hover disabled:text-code-faint"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </div>
        {sendError && (
          <p className="mt-2 text-[11px] text-red-400">
            메시지를 보내지 못했습니다. 다시 시도해 주세요.
          </p>
        )}
      </footer>
    </div>
  );
}

function isCommentCreatedEvent(
  event: unknown,
): event is { type: "comment-created"; comment: SourceCodeComment } {
  if (!event || typeof event !== "object") return false;
  const candidate = event as { type?: unknown; comment?: { id?: unknown } };
  return (
    candidate.type === "comment-created" &&
    typeof candidate.comment?.id === "number"
  );
}

function MessageTime({ createdAt }: { createdAt: string }) {
  const sentAt = new Date(createdAt);
  const hour = sentAt.getHours();
  const minute = String(sentAt.getMinutes()).padStart(2, "0");
  const period = hour < 12 ? "오전" : "오후";
  const displayHour = String(hour % 12 || 12).padStart(2, "0");

  return (
    <time
      dateTime={createdAt}
      className="shrink-0 pb-0.5 text-[10px] text-code-faint"
    >
      {`${period} ${displayHour}:${minute}`}
    </time>
  );
}
