"use client";

import { useState, type FormEvent } from "react";
import { Clock3, Send, UserPlus } from "lucide-react";

import { Modal } from "@/components/ui/modal";

type Invitation = {
  id: number;
  nickname: string;
  sentAt: string;
};

const INITIAL_INVITATIONS: Invitation[] = [
  { id: 1, nickname: "코딩하는지수", sentAt: "10분 전" },
  { id: 2, nickname: "backend_kim", sentAt: "1시간 전" },
];

export function InviteMembersModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [nickname, setNickname] = useState("");
  const [invitations, setInvitations] =
    useState<Invitation[]>(INITIAL_INVITATIONS);
  const [error, setError] = useState("");

  const sendInvitation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedNickname = nickname.trim();

    if (!trimmedNickname) {
      setError("초대할 유저의 닉네임을 입력해 주세요.");
      return;
    }

    if (
      invitations.some(
        (invitation) =>
          invitation.nickname.toLowerCase() === trimmedNickname.toLowerCase(),
      )
    ) {
      setError("이미 초대를 보낸 유저입니다.");
      return;
    }

    setInvitations((current) => [
      { id: Date.now(), nickname: trimmedNickname, sentAt: "방금 전" },
      ...current,
    ]);
    setNickname("");
    setError("");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="초대하기"
      square
    >
      <form onSubmit={sendInvitation}>
        <label
          htmlFor="invite-nickname"
          className="sr-only"
        >
          유저 닉네임
        </label>
        <div>
          <input
            autoFocus
            id="invite-nickname"
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value);
              if (error) setError("");
            }}
            placeholder="닉네임을 입력하세요"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "invite-nickname-error" : undefined}
            className="h-11 w-full rounded-full border border-code-border bg-code-bg px-4 text-[13px] text-code-fg outline-none transition-colors placeholder:text-code-line hover:border-code-faint focus:border-accent"
          />
          <button
            type="submit"
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-soft"
          >
            <Send aria-hidden="true" className="size-3.5" />
            초대 보내기
          </button>
        </div>
        {error && (
          <p
            id="invite-nickname-error"
            role="alert"
            className="mt-2 text-[11.5px] text-red-400"
          >
            {error}
          </p>
        )}
      </form>

      <section className="mt-6 border-t border-code-border pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[12.5px] font-semibold text-code-fg">
            초대 보낸 유저
          </h3>
          <span className="rounded-full bg-code-hover px-2 py-0.5 text-[10.5px] text-code-dim">
            {invitations.length}명
          </span>
        </div>

        {invitations.length > 0 ? (
          <ul className="space-y-2">
            {invitations.map((invitation) => (
              <li
                key={invitation.id}
                className="flex items-center gap-3 rounded-full border border-code-border bg-code-bg/60 px-4 py-2.5"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-soft">
                  <UserPlus aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-code-fg">
                    {invitation.nickname}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-code-faint">
                    <Clock3 aria-hidden="true" className="size-3" />
                    {invitation.sentAt} 초대 보냄
                  </p>
                </div>
                <span className="shrink-0 text-[10.5px] font-medium text-[#d7ba7d]">
                  수락 대기
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-code-border px-4 py-7 text-center text-[12px] text-code-faint">
            아직 초대를 보낸 유저가 없습니다.
          </div>
        )}
      </section>
    </Modal>
  );
}
