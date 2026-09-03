import Link from "next/link";

import { MODE_COPY, PERSPECTIVE_COPY, ROUND_COPY } from "@/lib/games/rps/rps-labels";
import type { RpsLocalRecord } from "@/lib/games/rps/rps-local-history";
import type {
  Perspective,
  RpsAccuracyStat,
  RpsGameResult,
} from "@/lib/games/rps/rps-types";

export type RpsSaveStatus = "saving" | "server" | "local";

const PERSPECTIVES: readonly Perspective[] = ["ME", "OPPONENT"];
const HISTORY_PREVIEW_COUNT = 5;

const historyDateFormat = new Intl.DateTimeFormat("ko-KR", {
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatAccuracy(accuracy: number | null) {
  return accuracy === null ? "—" : `${accuracy}%`;
}

function formatReactionTime(reactionTimeMs: number | null) {
  return reactionTimeMs === null ? "—" : `${(reactionTimeMs / 1000).toFixed(2)}초`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#f9fafb] px-4 py-3 text-left">
      <dt className="text-[13px] font-medium text-[#8b95a1]">{label}</dt>
      <dd className="mt-1 text-[17px] font-bold tabular-nums text-[#191f28]">{value}</dd>
    </div>
  );
}

function AccuracyRow({ label, stat }: { label: string; stat: RpsAccuracyStat }) {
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
  saveStatus: RpsSaveStatus;
  isLoggedIn: boolean;
}) {
  if (saveStatus === "saving") {
    return <p className="mt-4 text-center text-[13px] text-[#8b95a1]">기록을 저장하는 중입니다.</p>;
  }

  if (saveStatus === "server") {
    return <p className="mt-4 text-center text-[13px] text-[#8b95a1]">기록을 계정에 저장했습니다.</p>;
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
      <Link href="/login" className="font-semibold text-[#3182f6] underline-offset-2 hover:underline">
        로그인
      </Link>
      하면 기록을 계정에 보관할 수 있어요.
    </p>
  );
}

export function RpsResultPanel({
  result,
  saveStatus,
  localHistory,
  isLoggedIn,
  onRestart,
}: {
  result: RpsGameResult;
  saveStatus: RpsSaveStatus;
  localHistory: RpsLocalRecord[];
  isLoggedIn: boolean;
  onRestart: () => void;
}) {
  const summary = [
    MODE_COPY[result.mode].label,
    result.selectedRound ? `라운드 ${result.selectedRound}` : "라운드 1~3",
    `${Math.round(result.durationMs / 1000)}초`,
  ].join(" · ");

  return (
    <section className="mt-8">
      <div className="rounded-3xl border border-[#e5e8eb] bg-white p-6 text-center">
        <p className="text-[13px] font-medium text-[#8b95a1]">{summary}</p>
        <p className="mt-4 text-[13px] font-semibold text-[#3182f6]">정확도</p>
        <p className="text-[44px] font-bold leading-[1.1] tabular-nums text-[#191f28]">
          {formatAccuracy(result.accuracy)}
        </p>
        <p className="mt-1 text-sm text-[#6b7684]">
          {result.totalCount}문항 중 {result.correctCount}문항 정답
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 max-[420px]:grid-cols-1">
          <Metric
            label="평균 반응 속도"
            value={formatReactionTime(result.averageReactionTimeMs)}
          />
          <Metric label="최고 연속 정답" value={`${result.bestStreak}개`} />
        </dl>
      </div>

      <div className="mt-4 rounded-3xl border border-[#e5e8eb] bg-white p-6">
        <h2 className="text-[15px] font-bold text-[#191f28]">관점별 정확도</h2>
        <ul className="mt-4 space-y-4">
          {PERSPECTIVES.map((perspective) => (
            <AccuracyRow
              key={perspective}
              label={PERSPECTIVE_COPY[perspective].badge}
              stat={result.detail.byPerspective[perspective]}
            />
          ))}
        </ul>

        <h2 className="mt-8 text-[15px] font-bold text-[#191f28]">라운드별 정확도</h2>
        <ul className="mt-4 space-y-4">
          {result.detail.byRound.map(({ round, ...stat }) => (
            <AccuracyRow
              key={round}
              label={`라운드 ${round} · ${ROUND_COPY[round].title}`}
              stat={stat}
            />
          ))}
        </ul>
      </div>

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
                  {MODE_COPY[record.mode].label} · {formatAccuracy(record.accuracy)} ·{" "}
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
