"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { MyPageItem } from "@/components/my-page/my-page-section";
import { Modal } from "@/components/ui/modal";
import { ApiError } from "@/lib/api-client";
import { changeNickname } from "@/lib/auth/api";

const MAX_NICKNAME_LENGTH = 16;
const NICKNAME_PATTERN = /^[\w가-힣-]+$/;

export function NicknameChangeItem({ nickname }: { nickname: string | null }) {
  const router = useRouter();
  const [currentNickname, setCurrentNickname] = useState(nickname ?? "");
  const [draftNickname, setDraftNickname] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nextNickname = draftNickname.trim();
  const valid =
    nextNickname.length >= 2 && NICKNAME_PATTERN.test(nextNickname);

  const close = () => {
    setOpen(false);
    setDraftNickname("");
    setError("");
  };

  const submit = async () => {
    if (!nextNickname) {
      setError("닉네임을 입력해 주세요.");
      return;
    }
    if (nextNickname.length < 2) {
      setError("닉네임은 2자 이상이어야 합니다.");
      return;
    }
    if (!NICKNAME_PATTERN.test(nextNickname)) {
      setError("한글, 영문, 숫자와 -, _ 만 사용할 수 있습니다.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const user = await changeNickname(nextNickname);
      setCurrentNickname(user.nickname ?? nextNickname);
      close();
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError && caughtError.status === 409
          ? "이미 사용 중인 닉네임입니다. 다른 닉네임을 입력해 주세요."
          : caughtError instanceof ApiError && caughtError.status === 429
            ? "닉네임은 한국 시간 기준 하루에 한 번만 변경할 수 있어요. 내일 다시 시도해 주세요."
            : caughtError instanceof ApiError && caughtError.status >= 500
              ? "닉네임 변경 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요."
          : caughtError instanceof Error
            ? caughtError.message
            : "닉네임을 변경하지 못했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <MyPageItem
        title="닉네임"
        value={currentNickname || "-"}
        onClick={() => {
          setDraftNickname(currentNickname);
          setError("");
          setOpen(true);
        }}
      />

      <Modal
        open={open}
        onClose={close}
        title="닉네임 변경"
        description="닉네임은 한국 시간 기준 하루에 한 번만 변경할 수 있어요."
        widthClassName="max-w-md"
        footer={
          <button
            type="button"
            onClick={submit}
            disabled={!valid || submitting}
            className="ml-auto flex h-9 items-center rounded-full bg-accent px-5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "변경 중" : "변경하기"}
          </button>
        }
      >
        <label
          htmlFor="nickname-change"
          className="text-[13px] font-medium text-code-dim"
        >
          새 닉네임
        </label>
        <input
          autoFocus
          id="nickname-change"
          value={draftNickname}
          onChange={(event) =>
            setDraftNickname(event.target.value.slice(0, MAX_NICKNAME_LENGTH))
          }
          maxLength={MAX_NICKNAME_LENGTH}
          placeholder="닉네임을 입력하세요"
          className="mt-2 h-11 w-full rounded-lg border border-code-border bg-code-panel px-3 text-[14px] text-code-fg outline-none transition-colors placeholder:text-code-faint focus:border-accent"
        />
        {error && (
          <p role="alert" className="mt-2 text-[12px] text-red-500">
            {error}
          </p>
        )}
      </Modal>
    </>
  );
}
