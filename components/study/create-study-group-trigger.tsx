"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Modal } from "@/components/ui/modal";
import { createStudyGroup } from "@/lib/study/api";

export function CreateStudyGroupTrigger({
  className,
  returnTo,
}: {
  className: string;
  returnTo?: string;
}) {
  const router = useRouter();
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !trimmedDescription) {
      setError("스터디 이름과 소개를 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const { studyGroupId } = await createStudyGroup({
        name: trimmedName,
        description: trimmedDescription,
        isPrivate: !isPublic,
      });
      setOpen(false);
      router.push(returnTo ?? `/study/${studyGroupId}`);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "스터디 그룹을 만들지 못했습니다.",
      );
      setSubmitting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        새 스터디 만들기
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="스터디 그룹 생성"
        square
        footer={
          <button
            type="submit"
            form={formId}
            disabled={submitting}
            className="ml-auto flex h-9 items-center rounded-full bg-accent px-5 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:bg-code-hover disabled:text-code-faint"
          >
            {submitting ? "생성 중" : "확인"}
          </button>
        }
      >
        <form id={formId} onSubmit={submit} className="space-y-5">
          <div>
            <label
              htmlFor="study-group-name"
              className="mb-2 block text-[12.5px] font-semibold text-code-fg"
            >
              스터디 이름
            </label>
            <input
              id="study-group-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError("");
              }}
              placeholder="스터디 이름을 입력하세요"
              maxLength={50}
              required
              className="h-11 w-full rounded-full border border-code-border bg-code-bg px-4 text-[13px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent"
            />
          </div>
          <div>
            <label
              htmlFor="study-group-description"
              className="mb-2 block text-[12.5px] font-semibold text-code-fg"
            >
              스터디 소개
            </label>
            <textarea
              id="study-group-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                if (error) setError("");
              }}
              placeholder="스터디를 소개해 주세요"
              maxLength={500}
              required
              className="min-h-28 w-full resize-none rounded-xl border border-code-border bg-code-bg px-4 py-3 text-[13px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent"
            />
          </div>
          <label className="flex items-center gap-2 text-[13px] text-code-fg">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(event) => setIsPublic(event.target.checked)}
              className="size-4 accent-accent"
            />
            공개 목록에 표시하고 가입 신청 받기
          </label>
          {error && (
            <p role="alert" className="text-[11.5px] text-red-400">
              {error}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}
