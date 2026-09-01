"use client";

import { useMemo, useState } from "react";

import { ApiError, csrfHeader, request } from "@/lib/api-client";
import type { CommunityComment } from "@/lib/community/server-api";

function formatCommentDate(createdAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  }).format(new Date(createdAt));
}

function commentError(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "네트워크를 확인한 후 다시 시도해 주세요.";
}

/** 댓글과 한 단계 답글을 작성·수정·삭제한다. */
export function CommunityComments({
  postId,
  initialComments,
  currentUserId,
}: {
  postId: number;
  initialComments: CommunityComment[];
  currentUserId: number | null;
}) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [replyToId, setReplyToId] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createComment = async (commentContent: string, parentCommentId: number | null) => {
    const comment = await request<CommunityComment>(`/api/community/posts/${postId}/comments`, {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentContent, parentCommentId }),
    });
    setComments((previous) => [...previous, comment]);
  };

  const submitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await createComment(trimmedContent, null);
      setContent("");
    } catch (error) {
      setError(commentError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitReply = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!replyToId || !replyContent.trim()) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await createComment(replyContent.trim(), replyToId);
      setReplyContent("");
      setReplyToId(null);
    } catch (error) {
      setError(commentError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitEdit = async (commentId: number) => {
    const trimmedContent = editingContent.trim();
    if (!trimmedContent) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const comment = await request<CommunityComment>(
        `/api/community/posts/${postId}/comments/${commentId}`,
        {
          method: "PATCH",
          headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
          body: JSON.stringify({ content: trimmedContent }),
        },
      );
      setComments((previous) => previous.map((item) => (item.id === comment.id ? comment : item)));
      setEditingCommentId(null);
      setEditingContent("");
    } catch (error) {
      setError(commentError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteComment = async (commentId: number) => {
    if (!window.confirm("댓글과 답글을 삭제할까요?")) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await request<void>(`/api/community/posts/${postId}/comments/${commentId}`, {
        method: "DELETE",
        headers: await csrfHeader(),
      });
      setComments((previous) =>
        previous.filter(
          (comment) => comment.id !== commentId && comment.parentCommentId !== commentId,
        ),
      );
    } catch (error) {
      setError(commentError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const { rootComments, repliesByParentId } = useMemo(() => {
    const roots: CommunityComment[] = [];
    const replies = new Map<number, CommunityComment[]>();

    comments.forEach((comment) => {
      if (comment.parentCommentId === null) {
        roots.push(comment);
        return;
      }

      const parentReplies = replies.get(comment.parentCommentId) ?? [];
      parentReplies.push(comment);
      replies.set(comment.parentCommentId, parentReplies);
    });

    return { rootComments: roots, repliesByParentId: replies };
  }, [comments]);

  return (
    <section aria-labelledby="comments-title" className="mt-12 border-t border-[#eef0f3] pt-7">
      <h2 id="comments-title" className="text-sm font-semibold text-[#6b7684]">
        댓글 {comments.length}
      </h2>
      <ul className="mt-5 space-y-5">
        {rootComments.map((comment) => {
          const isMine = currentUserId === comment.authorId;
          const replies = repliesByParentId.get(comment.id) ?? [];

          return (
            <li key={comment.id} className="border-b border-[#eef0f3] pb-5 last:border-0">
              <CommentItem
                comment={comment}
                isMine={isMine}
                isEditing={editingCommentId === comment.id}
                editingContent={editingContent}
                isSubmitting={isSubmitting}
                onEdit={() => {
                  setEditingCommentId(comment.id);
                  setEditingContent(comment.content);
                }}
                onEditContentChange={setEditingContent}
                onSaveEdit={() => void submitEdit(comment.id)}
                onCancelEdit={() => setEditingCommentId(null)}
                onDelete={() => void deleteComment(comment.id)}
                onReply={() => {
                  setReplyToId(comment.id);
                  setReplyContent("");
                }}
              />
              {replies.length > 0 && (
                <ul className="mt-5 space-y-5 pl-4">
                  {replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentItem
                        comment={reply}
                        isMine={currentUserId === reply.authorId}
                        isEditing={editingCommentId === reply.id}
                        editingContent={editingContent}
                        isSubmitting={isSubmitting}
                        onEdit={() => {
                          setEditingCommentId(reply.id);
                          setEditingContent(reply.content);
                        }}
                        onEditContentChange={setEditingContent}
                        onSaveEdit={() => void submitEdit(reply.id)}
                        onCancelEdit={() => setEditingCommentId(null)}
                        onDelete={() => void deleteComment(reply.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {replyToId === comment.id && (
                <form className="mt-5" onSubmit={submitReply}>
                  <textarea
                    autoFocus
                    value={replyContent}
                    maxLength={1000}
                    onChange={(event) => setReplyContent(event.target.value)}
                    placeholder="답글을 입력해 주세요."
                    className="min-h-20 w-full resize-y rounded-xl border border-[#e5e8eb] px-4 py-3 text-[15px] text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
                  />
                  <div className="mt-3 flex justify-end gap-2">
                    <button type="button" onClick={() => setReplyToId(null)} className="text-sm font-semibold text-[#6b7684]">취소</button>
                    <button type="submit" disabled={isSubmitting || !replyContent.trim()} className="text-sm font-semibold text-[#3182f6] disabled:text-[#8b95a1]">
                      답글 등록
                    </button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
        {rootComments.length === 0 && <li className="text-[15px] text-[#8b95a1]">아직 댓글이 없습니다.</li>}
      </ul>
      {error && <p className="mt-4 text-sm font-medium text-[#e24b4a]" role="alert">{error}</p>}
      <form className="mt-5" onSubmit={submitComment}>
        <label className="sr-only" htmlFor="community-comment">댓글</label>
        <textarea id="community-comment" value={content} maxLength={1000} onChange={(event) => setContent(event.target.value)} placeholder="댓글을 입력해 주세요." className="min-h-24 w-full resize-y rounded-xl border border-[#e5e8eb] px-4 py-3 text-[15px] text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]" />
        <div className="mt-3 flex justify-end">
          <button type="submit" disabled={isSubmitting || !content.trim()} className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl bg-[#3182f6] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2272e5] disabled:cursor-not-allowed disabled:bg-[#8b95a1]">
            {isSubmitting ? "등록 중" : "댓글 등록"}
          </button>
        </div>
      </form>
    </section>
  );
}

function CommentItem({ comment, isMine, isEditing, editingContent, isSubmitting, onEdit, onEditContentChange, onSaveEdit, onCancelEdit, onDelete, onReply }: {
  comment: CommunityComment;
  isMine: boolean;
  isEditing: boolean;
  editingContent: string;
  isSubmitting: boolean;
  onEdit: () => void;
  onEditContentChange: (content: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
  onReply?: () => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#6b7684]">
        <span>{comment.authorNickname}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt)}</time>
        {!isEditing && (
          <div className="ml-auto flex gap-3">
            {onReply && <button type="button" onClick={onReply}>답글</button>}
            {isMine && <button type="button" onClick={onEdit}>수정</button>}
            {isMine && <button type="button" onClick={onDelete} className="text-[#e24b4a]">삭제</button>}
          </div>
        )}
      </div>
      {isEditing ? (
        <><textarea value={editingContent} maxLength={1000} onChange={(event) => onEditContentChange(event.target.value)} className="mt-2 min-h-20 w-full resize-y rounded-xl border border-[#e5e8eb] px-3 py-2 text-[15px] text-[#333d4b] outline-none focus:border-[#3182f6]" /><div className="mt-2 flex justify-end gap-2 text-sm font-semibold"><button type="button" onClick={onCancelEdit} className="text-[#6b7684]">취소</button><button type="button" disabled={isSubmitting || !editingContent.trim()} onClick={onSaveEdit} className="text-[#3182f6] disabled:text-[#8b95a1]">저장</button></div></>
      ) : <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-[1.6] text-[#333d4b]">{comment.content}</p>}
    </div>
  );
}
