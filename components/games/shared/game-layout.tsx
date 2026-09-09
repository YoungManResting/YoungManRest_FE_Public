import type { ReactNode } from "react";

export const GAME_CONTENT_WIDTH_CLASS = "mx-auto w-full min-w-0 max-w-[900px] md:px-8";

/** 모든 게임이 쓰는 좁은 단일 컬럼 레이아웃. */
export function GameShell({ children }: { children: ReactNode }) {
  return (
    <section className={`${GAME_CONTENT_WIDTH_CLASS} py-6 md:py-8`}>{children}</section>
  );
}

/** 라운드 안내·종료처럼 화면 전체를 채우는 안내 카드. */
export function GameStageCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#e5e8eb] bg-white px-4 py-10 text-center md:px-6 md:py-16">
      {eyebrow ? <p className="text-[13px] font-semibold text-[#3182f6]">{eyebrow}</p> : null}
      <h2 className="mt-2 text-[22px] font-bold tracking-[-0.02em] text-[#191f28]">{title}</h2>
      {description ? (
        <p className="mx-auto mt-3 max-w-[320px] text-[15px] leading-7 text-[#4e5968]">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}

/** 게임 진행 중 상단에 고정되는 진행 정보와 남은 시간 막대. */
export function GamePlayHeader({
  label,
  counter,
  remainingMs,
  totalMs,
}: {
  label: string;
  counter: string;
  remainingMs: number;
  totalMs: number;
}) {
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const remainingRatio = Math.min(1, Math.max(0, remainingMs / totalMs));

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[13px] font-medium text-[#8b95a1]">
        <span>{label}</span>
        <span className="tabular-nums">
          {counter}
          <span className="ml-3 font-semibold text-[#4e5968]">{remainingSeconds}초</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f2f4f6]">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            remainingSeconds <= 5 ? "bg-[#f04452]" : "bg-[#3182f6]"
          }`}
          style={{ width: `${remainingRatio * 100}%` }}
        />
      </div>
    </>
  );
}

/** 진행 중 언제든 처음 화면으로 돌아가는 버튼. */
export function GameQuitButton({ onQuit }: { onQuit: () => void }) {
  return (
    <div className="mt-6 text-center">
      <button
        type="button"
        onClick={onQuit}
        className="text-[13px] font-medium text-[#8b95a1] underline-offset-2 hover:text-[#4e5968] hover:underline"
      >
        그만하기
      </button>
    </div>
  );
}
