"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Clock3, Send, UserPlus } from "lucide-react";

import { Modal } from "@/components/ui/modal";
import {
  getSentStudyGroupInvitations,
  inviteToStudyGroup,
} from "@/lib/study/api";
import type { StudyGroupInvitation } from "@/lib/study/types";

function formatSentAt(createdAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(createdAt));
}

export function InviteMembersModal({
  open,
  onClose,
  studyGroupId,
}: {
  open: boolean;
  onClose: () => void;
  studyGroupId: number;
}) {
  const [nickname, setNickname] = useState("");
  const [invitations, setInvitations] = useState<StudyGroupInvitation[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    getSentStudyGroupInvitations(studyGroupId)
      .then(({ invitations: sentInvitations }) => setInvitations(sentInvitations))
      .catch((caughtError) =>
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "보낸 초대를 불러오지 못했습니다.",
        ),
      );
  }, [open, studyGroupId]);

  const sendInvitation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedNickname = nickname.trim();

    if (!trimmedNickname) {
      setError("초대할 유저의 닉네임을 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await inviteToStudyGroup(studyGroupId, trimmedNickname);
      const { invitations: sentInvitations } =
        await getSentStudyGroupInvitations(studyGroupId);
      setInvitations(sentInvitations);
      setNickname("");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "초대를 보내지 못했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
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
            disabled={submitting}
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-accent-soft"
          >
            <Send aria-hidden="true" className="size-3.5" />
            {submitting ? "보내는 중" : "초대 보내기"}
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
                key={invitation.invitationId}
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
                    {formatSentAt(invitation.createdAt)} 초대 보냄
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
