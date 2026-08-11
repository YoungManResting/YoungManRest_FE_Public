"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

import { completeMobileLogin, completeRegistration } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const MAX_LENGTH = 16;

/** 한글/영문/숫자와 _, - 만 허용. 목업이라 중복 검사는 하지 않는다. */
const NICKNAME_PATTERN = /^[\w가-힣-]+$/;

export function NicknameForm({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const value = nickname.trim();
  const valid = value.length >= 2 && NICKNAME_PATTERN.test(value);

  useEffect(() => {
    if (loading) return;

    if (user?.authenticated) {
      router.replace("/");
      return;
    }

    if (!user?.registrationPending) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  if (loading || !user?.registrationPending) {
    return null;
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!value) {
      setError("닉네임을 입력해 주세요.");
      return;
    }

    if (value.length < 2) {
      setError("닉네임은 2자 이상이어야 합니다.");
      return;
    }

    if (!NICKNAME_PATTERN.test(value)) {
      setError("한글, 영문, 숫자와 -, _ 만 사용할 수 있습니다.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await completeRegistration({ nickname: value });
      if (mobile) {
        const { redirectUrl } = await completeMobileLogin();
        window.location.assign(redirectUrl);
        return;
      }
      router.push("/");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "회원가입을 완료하지 못했습니다.",
      );
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8">
      <label htmlFor="nickname" className="sr-only">
        사용할 닉네임
      </label>

      {/* 알약형 입력 필드 */}
      <div className="relative">
        <input
          autoFocus
          id="nickname"
          value={nickname}
          onChange={(event) => {
            setNickname(event.target.value.slice(0, MAX_LENGTH));
            if (error) setError("");
          }}
          placeholder="사용할 닉네임"
          autoComplete="off"
          maxLength={MAX_LENGTH}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "nickname-error" : undefined}
          className={`h-[52px] w-full rounded-full border bg-white pl-6 pr-16 text-[15px] text-[#111827] outline-0 transition-[border-color,box-shadow] duration-150 placeholder:text-[#9ca3af] focus:outline-0 ${
            error
              ? "border-red-400/80 shadow-[inset_0_1px_3px_rgba(17,24,39,0.01),0_0_8px_rgba(248,113,113,0.6)]"
              : "border-[rgba(82,168,236,0.8)] shadow-[inset_0_1px_3px_rgba(17,24,39,0.01),0_0_8px_rgba(82,168,236,0.6)] focus:border-[rgba(82,168,236,0.8)]"
          }`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-[12.5px] tabular-nums text-[#9ca3af]"
        >
          {value.length}/{MAX_LENGTH}
        </span>
      </div>

      {error && (
        <p
          id="nickname-error"
          role="alert"
          className="mt-3 text-center text-[12.5px] text-red-500"
        >
          {error}
        </p>
      )}

      {/* 알약형 확인 CTA */}
      <button
        type="submit"
        disabled={submitting}
        aria-disabled={!valid}
        className={`mt-7 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out ${
          valid
            ? "bg-accent hover:bg-accent-soft"
            : "bg-accent/40 hover:bg-accent/50"
        }`}
      >
        {submitting ? "처리 중" : "확인"}
        <ArrowRight aria-hidden="true" className="size-[18px]" />
      </button>

    </form>
  );
}
