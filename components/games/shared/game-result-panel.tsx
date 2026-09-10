import Link from "next/link";
import type { ReactNode } from "react";

import type { GameSaveStatus } from "@/components/games/shared/use-game-session";
import {
  formatAccuracy,
  formatReactionTime,
  MODE_LABEL,
} from "@/lib/games/shared/game-labels";
import type { GameRecord } from "@/lib/games/shared/game-local-history";
import type { AccuracyStat } from "@/lib/games/shared/game-metrics";
import type { GameResult } from "@/lib/games/shared/game-types";

const HISTORY_PREVIEW_COUNT = 5;

const historyDateFormat = new Intl.DateTimeFormat("ko-KR", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export type ResultMetric = { label: string; value: string };
export type ResultBreakdown = {
  title: string;
  rows: ReadonlyArray<{ label: string; stat: AccuracyStat }>;
};

function Metric({ label, value }: ResultMetric) {
  return (
    <div className="rounded-2xl bg-[#f9fafb] px-4 py-3 text-left">
      <dt className="text-[13px] font-medium text-[#8b95a1]">{label}</dt>
      <dd className="mt-1 text-[17px] font-bold tabular-nums text-[#191f28]">{value}</dd>
    </div>
  );
}

function AccuracyRow({ label, stat }: { label: string; stat: AccuracyStat }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-[#4e5968]">{label}</span>
        <span className="text-sm font-semibold tabular-nums text-[#191f28]">
          {formatAccuracy(stat.accuracy)}
          <span className="ml-1.5 text-[13px] font-medium text-[#8b95a1]">
            {stat.correct}/{stat.total}
          </span>
        </span>
      </div>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#f2f4f6]">
        <div
          className="h-full rounded-full bg-[#3182f6]"
          style={{ width: `${stat.accuracy ?? 0}%` }}
        />
      </div>
    </li>
  );
}

function SaveNotice({
  saveStatus,
  isLoggedIn,
}: {
  saveStatus: GameSaveStatus;
  isLoggedIn: boolean;
}) {
  if (saveStatus === "saving") {
    return <p className="mt-4 text-center text-[13px] text-[#8b95a1]">기록을 저장하는 중입니다.</p>;
  }

  if (saveStatus === "server") {
    return (
      <p className="mt-4 text-center text-[13px] text-[#8b95a1]">게임 클리어 기록을 저장했습니다.</p>
    );
  }

  if (isLoggedIn) {
    return (
      <p className="mt-4 text-center text-[13px] text-[#8b95a1]">
        서버에 저장하지 못해 이 기기에만 기록했습니다.
      </p>
    );
  }

  return (
    <p className="mt-4 text-center text-[13px] text-[#8b95a1]">
      이 기기에서만 기록됩니다.{" "}
      <Link
        href="/login"
        className="font-semibold text-[#3182f6] underline-offset-2 hover:underline"
      >
        로그인
      </Link>
      하면 기록을 계정에 보관할 수 있어요.
    </p>
  );
}

/** 공통 지표를 보여주고 기록 저장 상태를 안내하는 결과 화면. */
export function GameResultPanel({
  result,
  summary,
  scoreLabel = "정확도",
  metrics,
  breakdowns,
  note,
  saveStatus,
  localHistory,
  isLoggedIn,
  onRestart,
}: {
  result: GameResult;
  summary: string;
  scoreLabel?: string;
  metrics: ReadonlyArray<ResultMetric>;
  breakdowns: ReadonlyArray<ResultBreakdown>;
  note?: ReactNode;
  saveStatus: GameSaveStatus;
  localHistory: GameRecord[];
  isLoggedIn: boolean;
  onRestart: () => void;
}) {
  return (
    <section>
      <div className="rounded-3xl border border-[#e5e8eb] bg-white p-6 text-center">
        <p className="text-[13px] font-medium text-[#8b95a1]">{summary}</p>
        <p className="mt-4 text-[13px] font-semibold text-[#3182f6]">{scoreLabel}</p>
        <p className="text-[44px] font-bold leading-[1.1] tabular-nums text-[#191f28]">
          {formatAccuracy(result.accuracy)}
        </p>
        <p className="mt-1 text-sm text-[#6b7684]">
          {result.totalCount}문항 중 {result.correctCount}문항 정답
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
          {metrics.map((metric) => (
            <Metric key={metric.label} {...metric} />
          ))}
        </dl>
      </div>

      {breakdowns.length > 0 ? (
        <div className="mt-4 rounded-3xl border border-[#e5e8eb] bg-white p-6">
          {breakdowns.map(({ title, rows }, index) => (
            <div key={title} className={index === 0 ? "" : "mt-8"}>
              <h2 className="text-[15px] font-bold text-[#191f28]">{title}</h2>
              <ul className="mt-4 space-y-4">
                {rows.map((row) => (
                  <AccuracyRow key={row.label} label={row.label} stat={row.stat} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {note ? <div className="mt-4">{note}</div> : null}

      <SaveNotice saveStatus={saveStatus} isLoggedIn={isLoggedIn} />

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="h-13 flex-1 rounded-2xl bg-[#3182f6] text-[15px] font-semibold text-white transition-colors hover:bg-[#1b64da]"
        >
          다시하기
        </button>
        <Link
          href="/ai-역량검사"
          className="flex h-13 flex-1 items-center justify-center rounded-2xl bg-[#f2f4f6] text-[15px] font-semibold text-[#4e5968] no-underline transition-colors hover:bg-[#e5e8eb]"
        >
          다른 게임
        </Link>
      </div>

      {localHistory.length > 0 ? (
        <div className="mt-8">
          <h2 className="text-[15px] font-bold text-[#191f28]">이 기기 기록</h2>
          <ul className="mt-3 divide-y divide-[#f2f4f6]">
            {localHistory.slice(0, HISTORY_PREVIEW_COUNT).map((record) => (
              <li
                key={record.completedAt}
                className="flex items-baseline justify-between gap-3 py-3 text-sm"
              >
                <span className="text-[#8b95a1]">
                  {historyDateFormat.format(new Date(record.completedAt))}
                </span>
                <span className="font-medium tabular-nums text-[#4e5968]">
                  {MODE_LABEL[record.mode]} · {formatAccuracy(record.accuracy)} ·{" "}
                  {formatReactionTime(record.averageReactionTimeMs)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
