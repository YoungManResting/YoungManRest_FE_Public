"use client";

import type { JSONContent } from "@tiptap/core";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { CommunityBoardSelector } from "@/components/community/community-board-selector";
import { CommunityWriteEditor } from "@/components/community/community-write-editor";
import { ApiError, csrfHeader, request } from "@/lib/api-client";
import type { CommunityBoard } from "@/lib/community/server-api";

type ImageUploadResponse = {
  attachmentId: number;
  url: string;
  uploadUrl: string;
};

function collectAttachmentIds(content: JSONContent): number[] {
  const ids = new Set<number>();
  const visit = (node: JSONContent) => {
    const attachmentId = node.attrs?.attachmentId;
    if (typeof attachmentId === "number") ids.add(attachmentId);
    node.content?.forEach(visit);
  };
  visit(content);
  return [...ids];
}

/** 게시글과 이미지 첨부를 같은 인증 세션으로 저장하는 글쓰기 폼. */
export function CommunityWriteForm({ boards }: { boards: CommunityBoard[] }) {
  const router = useRouter();
  const [boardId, setBoardId] = useState<number | null>(boards[0]?.id ?? null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<JSONContent>({ type: "doc", content: [] });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadImage = async (file: File): Promise<ImageUploadResponse> => {
    if (collectAttachmentIds(content).length >= 10) {
      throw new Error("이미지는 최대 10장까지 첨부할 수 있습니다.");
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("이미지는 10MB 이하만 첨부할 수 있습니다.");
    }

    const upload = await request<ImageUploadResponse>("/api/community/images/presign", {
      method: "POST",
      headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: file.type, fileSize: file.size }),
    });
    const response = await fetch(upload.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!response.ok) {
      throw new Error("이미지 업로드에 실패했습니다.");
    }
    return upload;
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!boardId) {
      setError("게시판을 선택해 주세요.");
      return;
    }
    if (!title.trim()) {
      setError("제목을 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      await request("/api/community/posts", {
        method: "POST",
        headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
        body: JSON.stringify({
          boardId,
          title,
          content,
          attachmentIds: collectAttachmentIds(content),
        }),
      });
      router.push("/community");
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : "네트워크를 확인한 후 다시 시도해 주세요.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="mt-8">
        <p className="mb-2 text-sm font-semibold text-[#333d4b]">게시판</p>
        <CommunityBoardSelector boards={boards} selectedBoardId={boardId} onSelect={setBoardId} />
      </div>

      <div className="mt-8">
        <label htmlFor="community-write-title" className="mb-2 block text-sm font-semibold text-[#333d4b]">
          제목
        </label>
        <input
          id="community-write-title"
          type="text"
          value={title}
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="제목을 입력해 주세요"
          className="h-12 w-full rounded-xl border border-[#e5e8eb] bg-white px-3 text-[16px] font-medium text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
        />
      </div>

      <div className="mt-8">
        <CommunityWriteEditor onChange={setContent} onUploadImage={uploadImage} />
      </div>

      {error && <p className="mt-4 text-sm font-medium text-[#e24b4a]" role="alert">{error}</p>}

      <div className="mt-10 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-[#3182f6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2272e5] focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-[#8b95a1]"
        >
          {isSubmitting ? "등록 중" : "등록"}
        </button>
      </div>
    </form>
  );
}
