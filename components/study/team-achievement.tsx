"use client";

import { useMemo, useState } from "react";
import { Flame, Trophy } from "lucide-react";

import {
  GRANULARITY_LABEL,
  GRANULARITY_RANGE,
  MEMBER_ACTIVITY,
  TEAM_DAILY,
  UNIT_NOUN,
  bestStreak,
  currentStreak,
  toBuckets,
  type Bucket,
  type Granularity,
} from "./activity";

const GRANULARITIES: Granularity[] = ["daily", "weekly", "monthly"];

/** GitHub 기여 그래프와 같은 5단계 농도. 0단계는 빈 칸. */
const LEVEL_COLOR = [
  "rgba(255,255,255,0.055)",
  "#0e4429",
  "#006d32",
  "#26a641",
  "#39d353",
] as const;

/** 이번 주 팀 목표(목업). */
const WEEKLY_TEAM_GOAL = 60;

type Hovered = { who: string; bucket: Bucket } | null;

function Grid({
  who,
  buckets,
  onHover,
}: {
  who: string;
  buckets: Bucket[];
  onHover: (hovered: Hovered) => void;
}) {
  return (
    <div
      role="img"
      aria-label={`${who} 성취도 히트맵. ${buckets
        .slice(-6)
        .map((bucket) => `${bucket.label} ${bucket.value}문제`)
        .join(", ")}`}
      className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-[3px]"
      onMouseLeave={() => onHover(null)}
    >
      {buckets.map((bucket) => (
        <div
          key={bucket.label}
          title={`${who} · ${bucket.label} · ${bucket.value}문제`}
          onMouseEnter={() => onHover({ who, bucket })}
          style={{ backgroundColor: LEVEL_COLOR[bucket.level] }}
          className="h-[15px] rounded-[3px] outline-offset-1 transition-[outline-color] duration-150 outline outline-1 outline-transparent hover:outline-white/40"
        />
      ))}
    </div>
  );
}

export function TeamAchievement({ groupName }: { groupName?: string }) {
  const [granularity, setGranularity] = useState<Granularity>("daily");
  const [hovered, setHovered] = useState<Hovered>(null);

  const teamBuckets = useMemo(
    () => toBuckets(TEAM_DAILY, granularity),
    [granularity],
  );

  const memberRows = useMemo(
    () =>
      MEMBER_ACTIVITY.map((member) => ({
        ...member,
        buckets: toBuckets(member.daily, granularity),
        streak: currentStreak(member.daily),
        best: bestStreak(member.daily),
        today: member.daily[member.daily.length - 1],
      })),
    [granularity],
  );

  const teamStreak = currentStreak(TEAM_DAILY);
  const teamBest = bestStreak(TEAM_DAILY);
  const thisWeek = TEAM_DAILY.slice(-7).reduce((sum, day) => sum + day, 0);
  const goalRatio = Math.min(100, Math.round((thisWeek / WEEKLY_TEAM_GOAL) * 100));
  const activeToday = memberRows.filter((member) => member.today > 0).length;
  const resting = memberRows.filter((member) => member.today === 0);
  const leader = memberRows.reduce((top, member) =>
    member.streak > top.streak ? member : top,
  );

  return (
    <section
      aria-labelledby="achievement-heading"
      className="rounded-xl border border-code-border bg-code-panel"
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-code-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2
            id="achievement-heading"
            className="text-[13px] font-semibold text-code-fg"
          >
            {groupName ? `${groupName} · 팀 성취도` : "팀 성취도"}
          </h2>
          <p className="mt-0.5 truncate text-[11.5px] text-code-faint">
            {hovered
              ? `${hovered.who} · ${hovered.bucket.label} · ${hovered.bucket.value}문제`
              : `${GRANULARITY_RANGE[granularity]} · 칸이 진할수록 많이 풀었습니다`}
          </p>
        </div>

        <div
          role="group"
          aria-label="성취도 집계 단위"
          className="flex shrink-0 items-center gap-0.5 rounded-full border border-code-border bg-code-bg p-0.5"
        >
          {GRANULARITIES.map((unit) => {
            const active = unit === granularity;

            return (
              <button
                key={unit}
                type="button"
                onClick={() => setGranularity(unit)}
                aria-pressed={active}
                className={`h-6 rounded-full px-3 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? "bg-accent text-white"
                    : "text-code-faint hover:text-code-fg"
                }`}
              >
                {GRANULARITY_LABEL[unit]}
              </button>
            );
          })}
        </div>
      </header>

      {/* 요약 지표 — 연속 기록과 목표 진행률을 앞세워 "끊지 않으려는" 동기를 만든다 */}
      <div className="grid gap-px bg-code-border sm:grid-cols-3">
        <div className="bg-code-panel px-4 py-3">
          <p className="text-[11px] text-code-faint">팀 연속 학습</p>
          <p className="mt-1 flex items-baseline gap-1.5 text-[18px] font-semibold text-code-fg">
            <Flame aria-hidden="true" className="size-4 text-[#ff8a3d]" />
            {teamStreak}일
          </p>
          <p className="mt-0.5 text-[11px] text-code-faint">
            최고 기록 {teamBest}일
          </p>
        </div>

        <div className="bg-code-panel px-4 py-3">
          <p className="text-[11px] text-code-faint">이번 주 팀 목표</p>
          <p className="mt-1 text-[18px] font-semibold tabular-nums text-code-fg">
            {thisWeek}
            <span className="text-[12px] font-normal text-code-faint">
              {" "}
              / {WEEKLY_TEAM_GOAL}문제
            </span>
          </p>
          <div
            role="progressbar"
            aria-valuenow={goalRatio}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="이번 주 팀 목표 진행률"
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
          >
            <div
              style={{ width: `${goalRatio}%` }}
              className="h-full rounded-full bg-[#39d353]"
            />
          </div>
        </div>

        <div className="bg-code-panel px-4 py-3">
          <p className="text-[11px] text-code-faint">오늘 참여</p>
          <p className="mt-1 text-[18px] font-semibold tabular-nums text-code-fg">
            {activeToday}
            <span className="text-[12px] font-normal text-code-faint">
              {" "}
              / {memberRows.length}명
            </span>
          </p>
          <p className="mt-0.5 truncate text-[11px] text-code-faint">
            {resting.length === 0
              ? "전원 오늘 기록을 채웠습니다"
              : `${resting.map((member) => member.name).join(", ")} 남았어요`}
          </p>
        </div>
      </div>

      {/* 히트맵 */}
      <div className="border-t border-code-border px-4 py-3.5">
        <div className="flex items-center gap-3">
          <span className="w-[76px] shrink-0 text-[11.5px] font-semibold text-code-fg">
            팀 전체
          </span>
          <Grid who="팀 전체" buckets={teamBuckets} onHover={setHovered} />
          <span className="w-[62px] shrink-0 text-right text-[11px] tabular-nums text-code-faint">
            {teamBuckets.reduce((sum, bucket) => sum + bucket.value, 0)}문제
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-3">
          <span className="w-[76px] shrink-0" />
          <div className="flex min-w-0 flex-1 justify-between text-[10.5px] text-code-line">
            <span>{teamBuckets[0]?.label}</span>
            <span>{teamBuckets[teamBuckets.length - 1]?.label}</span>
          </div>
          <span className="w-[62px] shrink-0" />
        </div>

        <ul className="mt-3 space-y-1.5 border-t border-code-border pt-3">
          {memberRows.map((member) => (
            <li key={member.name} className="flex items-center gap-3">
              <span
                className={`flex w-[76px] shrink-0 items-center gap-1 truncate text-[11.5px] ${
                  member.isMe ? "font-semibold text-code-fg" : "text-code-dim"
                }`}
              >
                <span className="truncate">{member.name}</span>
                {member.name === leader.name && (
                  <Trophy
                    aria-label="가장 긴 연속 기록"
                    className="size-3 shrink-0 text-[#e3b341]"
                  />
                )}
              </span>

              <Grid
                who={member.name}
                buckets={member.buckets}
                onHover={setHovered}
              />

              <span className="flex w-[62px] shrink-0 items-center justify-end gap-1 text-[11px] tabular-nums">
                {member.streak > 0 ? (
                  <>
                    <Flame aria-hidden="true" className="size-3 text-[#ff8a3d]" />
                    <span className="text-code-dim">{member.streak}일</span>
                  </>
                ) : (
                  <span className="text-code-line">오늘 비어요</span>
                )}
              </span>
            </li>
          ))}
        </ul>

        {/* 범례 */}
        <div className="mt-4 flex items-center justify-between border-t border-code-border pt-3 text-[10.5px] text-code-faint">
          <span>
            {GRANULARITY_LABEL[granularity]} 기준 · 1칸 = 1
            {UNIT_NOUN[granularity]}
          </span>
          <span className="flex items-center gap-1">
            적음
            {LEVEL_COLOR.map((color, level) => (
              <span
                key={color}
                aria-hidden="true"
                style={{ backgroundColor: color }}
                className="size-[10px] rounded-[2px]"
                data-level={level}
              />
            ))}
            많음
          </span>
        </div>
      </div>
    </section>
  );
}
