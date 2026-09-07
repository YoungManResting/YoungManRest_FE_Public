"use client";

import { Delete } from "lucide-react";

export const PASSWORD_LENGTH = 6;

const KEYPAD_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

type PasswordKeypadProps = {
  value: string;
  onChange: (password: string) => void;
  className?: string;
};

export function PasswordKeypad({
  value,
  onChange,
  className = "",
}: Readonly<PasswordKeypadProps>) {
  const enterNumber = (number: number) => {
    if (value.length >= PASSWORD_LENGTH) return;
    onChange(`${value}${number}`);
  };

  const deleteNumber = () => onChange(value.slice(0, -1));

  return (
    <div
      className={`w-full max-w-[360px] rounded-[28px] border border-white/[0.08] bg-[rgba(10,14,24,0.62)] px-5 pb-5 pt-6 text-[#f5f5f7] shadow-[0_24px_70px_-38px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl [@media(max-height:600px)]:rounded-[22px] [@media(max-height:600px)]:pb-4 [@media(max-height:600px)]:pt-4 sm:px-6 sm:pb-6 ${className}`}
    >
      <section className="flex flex-col items-center" aria-labelledby="password-keypad-title">
        <h2 id="password-keypad-title" className="m-0 text-[15px] font-semibold leading-6 text-white/60">
          비밀번호를 입력해주세요
        </h2>

        <div
          className="mt-5 flex items-center justify-center gap-2 [@media(max-height:600px)]:mt-3"
          role="status"
          aria-label={`${PASSWORD_LENGTH}자리 중 ${value.length}자리 입력됨`}
          aria-live="polite"
        >
          {Array.from({ length: PASSWORD_LENGTH }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={`flex h-11 w-9 items-center justify-center rounded-xl text-xl font-semibold tabular-nums transition-[background-color,box-shadow,color] duration-150 [@media(max-height:600px)]:h-9 [@media(max-height:600px)]:w-8 [@media(max-height:600px)]:text-lg ${index < value.length ? "bg-white/[0.1] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]" : "bg-white/[0.035] text-transparent shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"}`}
            >
              {value[index] ?? ""}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-7 [@media(max-height:600px)]:mt-4" aria-label="숫자 키패드">
        <div className="grid grid-cols-3 gap-x-2 gap-y-1 [@media(max-height:600px)]:gap-y-0.5">
          {KEYPAD_NUMBERS.map((number) => (
            <KeypadButton key={number} ariaLabel={`숫자 ${number}`} onClick={() => enterNumber(number)}>
              {number}
            </KeypadButton>
          ))}
          <span aria-hidden="true" />
          <KeypadButton ariaLabel="숫자 0" onClick={() => enterNumber(0)}>0</KeypadButton>
          <KeypadButton ariaLabel="마지막 자리 지우기" disabled={value.length === 0} onClick={deleteNumber}>
            <Delete className="size-[22px]" aria-hidden="true" strokeWidth={1.8} />
          </KeypadButton>
        </div>
      </section>
    </div>
  );
}

export function PasswordKeypadSubmitButton({
  disabled = false,
  submitting = false,
  onClick,
}: Readonly<{
  disabled?: boolean;
  submitting?: boolean;
  onClick: () => void;
}>) {
  return (
    <button
      type="button"
      disabled={disabled || submitting}
      onClick={onClick}
      className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center rounded-full border-0 bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white shadow-[0_1px_2px_rgba(0,0,0,0.18),0_10px_30px_-14px_rgba(0,113,227,0.8)] transition-[background-color,transform,opacity] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071e3] disabled:cursor-default disabled:opacity-0"
    >
      {submitting ? "확인 중..." : "입장하기"}
    </button>
  );
}

function KeypadButton({ ariaLabel, children, disabled = false, onClick }: Readonly<{
  ariaLabel: string;
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}>) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      className="flex h-16 cursor-pointer items-center justify-center rounded-2xl border-0 bg-transparent text-[24px] font-medium leading-none text-white transition-[background-color,transform,opacity] duration-150 [@media(max-height:600px)]:h-11 [@media(max-height:600px)]:text-[22px] hover:bg-white/[0.07] active:scale-[0.96] active:bg-white/[0.11] disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
