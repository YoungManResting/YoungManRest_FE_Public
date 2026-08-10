"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { GithubIcon } from "@/components/icons";
import { Modal } from "@/components/ui/modal";
import { logOut } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
      <dt className="shrink-0 text-[12.5px] text-[rgba(0,12,30,0.55)] sm:w-28">
        {label}
      </dt>
      <dd className="min-w-0 text-[14px] text-[#23242a]">{children}</dd>
    </div>
  );
}

export function AccountPanel() {
  const router = useRouter();
  const { user } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogOut = async () => {
    setLoggingOut(true);

    try {
      await logOut();
      router.replace("/");
    } finally {
      setLoggingOut(false);
    }
  };

  /** 목업이라 서버 호출 없이 로그인 플래그만 지우고 랜딩으로 돌려보낸다. */
  const withdraw = async () => {
    setConfirmOpen(false);
    await logOut();
    router.push("/");
  };

  return (
    <>
      <section
        aria-labelledby="account-heading"
        className="rounded-xl border border-[rgba(0,12,30,0.1)] bg-desk-soft"
      >
        <h2
          id="account-heading"
          className="border-b border-[rgba(0,12,30,0.1)] px-5 py-3.5 text-[13px] font-semibold text-[rgba(0,12,30,0.8)]"
        >
          계정
        </h2>

        <dl className="divide-y divide-[rgba(0,12,30,0.08)]">
          {/* 1. 닉네임 */}
          <Row label="닉네임">{user?.nickname ?? "-"}</Row>

          {/* 2. 가입 경로 */}
          <Row label="가입 경로">
            <span className="flex flex-wrap items-center gap-2">
              <GithubIcon className="size-4 shrink-0" />
              <span>GitHub</span>
              <span className="text-[rgba(0,12,30,0.55)]">
                @{user?.githubLogin ?? "-"}
              </span>
            </span>
          </Row>
        </dl>

        <div className="border-t border-[rgba(0,12,30,0.1)] px-5 py-4">
          <button
            type="button"
            onClick={handleLogOut}
            disabled={loggingOut}
            className="flex h-9 items-center justify-center rounded-full border border-[rgba(0,12,30,0.14)] bg-white px-5 text-[13px] font-semibold text-[rgba(0,12,30,0.8)] transition-colors hover:bg-[rgba(0,12,30,0.04)] hover:text-[#23242a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "로그아웃 중" : "로그아웃"}
          </button>
        </div>
      </section>

      {/* 3. 회원 탈퇴 */}
      <section
        aria-labelledby="withdraw-heading"
        className="mt-6 rounded-xl border border-[rgba(0,12,30,0.1)] bg-desk-soft px-5 py-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2
              id="withdraw-heading"
              className="text-[13px] font-semibold text-[rgba(0,12,30,0.8)]"
            >
              회원 탈퇴
            </h2>
            <p className="mt-1 text-[12.5px] leading-5 text-[rgba(0,12,30,0.55)]">
              계정과 작성한 스터디 기록이 모두 삭제되며 되돌릴 수 없습니다.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex h-9 shrink-0 items-center justify-center rounded-full border border-red-500/40 bg-white px-5 text-[13px] font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            회원 탈퇴
          </button>
        </div>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="회원 탈퇴"
        description="정말 탈퇴하시겠어요? 이 작업은 되돌릴 수 없습니다."
        widthClassName="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="flex h-9 items-center rounded-full px-4 text-[13px] font-semibold text-code-dim transition-colors hover:bg-code-hover hover:text-code-fg"
            >
              취소
            </button>
            <button
              type="button"
              onClick={withdraw}
              className="flex h-9 items-center rounded-full bg-red-500 px-5 text-[13px] font-semibold text-white transition-colors hover:bg-red-400"
            >
              탈퇴하기
            </button>
          </div>
        }
      >
        <ul className="space-y-2 text-[13px] leading-6 text-code-dim">
          <li>· 닉네임 {user?.nickname ?? ""} 계정이 삭제됩니다.</li>
          <li>· 참여 중인 스터디에서 자동으로 나가게 됩니다.</li>
          <li>· 작성한 코드와 리뷰는 복구할 수 없습니다.</li>
        </ul>
      </Modal>
    </>
  );
}
