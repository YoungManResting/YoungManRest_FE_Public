"use client";

import { useEffect, useRef } from "react";

import { csrfHeader, request } from "@/lib/api-client";

/** 로그인한 사용자가 실제 게시글 상세 화면을 열면 조회수를 기록한다. */
export function CommunityPostViewTracker({ postId }: { postId: number | null }) {
  const viewedPostId = useRef<number | null>(null);

  useEffect(() => {
    if (!postId || viewedPostId.current === postId) return;
    viewedPostId.current = postId;

    const recordView = async () => {
      await request<void>(`/api/community/posts/${postId}/views`, {
        method: "POST",
        headers: await csrfHeader(),
      });
    };
    void recordView().catch(() => {});
  }, [postId]);

  return null;
}
