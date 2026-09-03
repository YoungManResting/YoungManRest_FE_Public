import type { ReactNode } from "react";

import { MODE_DESCRIPTION, MODE_LABEL, MODES } from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

/** 게임 목표·규칙 안내와 모드 선택을 담은 시작 화면. */
export function GameIntro({
  description,
  rules,
  mode,
  onModeChange,
  modeDescription,
  options,
  onStart,
}: {
  description: ReactNode;
  rules: ReadonlyArray<{ badge?: string; text: string }>;
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  modeDescription?: string;
  options?: ReactNode;
  onStart: () => void;
}) {
  return (
    <>
      <p className="text-center text-[15px] leading-7 text-[#4e5968]">{description}</p>

      <ul className="mt-6 space-y-3 rounded-3xl bg-[#f9fafb] p-5">
        {rules.map(({ badge, text }) => (
          <li key={text} className="flex items-start gap-3">
            {badge ? (
              <span className="mt-0.5 shrink-0 rounded-lg bg-white px-2 py-1 text-[12px] font-semibold text-[#3182f6]">
                {badge}
              </span>
            ) : (
              <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#b0b8c1]" />
            )}
            <p className="text-sm leading-6 text-[#4e5968]">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <div className="flex gap-1 rounded-2xl bg-[#f2f4f6] p-1">
          {MODES.map((candidate) => (
            <button
              key={candidate}
              type="button"
              onClick={() => onModeChange(candidate)}
              aria-pressed={mode === candidate}
              className={`h-11 flex-1 rounded-xl text-[15px] font-semibold transition-colors ${
                mode === candidate
                  ? "bg-white text-[#191f28] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                  : "text-[#8b95a1] hover:text-[#4e5968]"
              }`}
            >
              {MODE_LABEL[candidate]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-[13px] leading-6 text-[#8b95a1]">
          {modeDescription ?? MODE_DESCRIPTION[mode]}
        </p>
      </div>

      {options}

      <button
        type="button"
        onClick={onStart}
        className="mt-8 h-14 w-full rounded-2xl bg-[#3182f6] text-[16px] font-bold text-white transition-colors hover:bg-[#1b64da]"
      >
        시작하기
      </button>
    </>
  );
}

/** 난이도·라운드처럼 게임마다 다른 선택지를 같은 모양으로 보여준다. */
export function GameOptionGroup<Value extends string | number | null>({
  label,
  options,
  value,
  onChange,
  description,
}: {
  label: string;
  options: ReadonlyArray<{ value: Value; label: string }>;
  value: Value;
  onChange: (value: Value) => void;
  description?: string;
}) {
  return (
    <div className="mt-6">
      <p className="text-[13px] font-semibold text-[#4e5968]">{label}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={`h-10 rounded-xl px-4 text-sm font-semibold transition-colors ${
              value === option.value
                ? "bg-[#e8f1fe] text-[#1b64da]"
                : "bg-[#f2f4f6] text-[#6b7684] hover:bg-[#e5e8eb]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {description ? (
        <p className="mt-3 text-[13px] leading-6 text-[#8b95a1]">{description}</p>
      ) : null}
    </div>
  );
}
