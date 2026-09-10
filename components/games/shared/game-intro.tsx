import type { ReactNode } from "react";

import { MODE_LABEL, MODES } from "@/lib/games/shared/game-labels";
import type { GameMode } from "@/lib/games/shared/game-types";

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
    <div className="flex min-h-full flex-col">
      <ul className="space-y-3 rounded-3xl bg-[#f9fafb] p-4">
        <li className="flex items-start gap-3">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#b0b8c1]" />
          <p className="text-sm leading-6 text-[#4e5968]">{description}</p>
        </li>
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

      <div className="mt-6 flex gap-1 rounded-2xl bg-[#f2f4f6] p-1">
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

      {modeDescription ? <p className="mt-3 text-sm leading-6 text-[#6b7684]">{modeDescription}</p> : null}
      {options}

      <footer className="mt-auto pt-6">
        <button
          type="button"
          onClick={onStart}
          className="h-14 w-full rounded-2xl bg-[#3182f6] text-[16px] font-bold text-white transition-colors hover:bg-[#1b64da]"
        >
          시작하기
        </button>
      </footer>
    </div>
  );
}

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
