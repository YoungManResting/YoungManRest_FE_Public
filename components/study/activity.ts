/**
 * 팀 성취도 히트맵용 목업 활동 데이터.
 *
 * GitHub 기여 그래프(=속칭 "잔디")를 참고했다. GitHub는 하루 단위 칸을
 * 5단계 농도로 칠하고 칸마다 상세 수치를 보여주는 방식으로 "꾸준함"을
 * 눈에 보이게 만든다(참고: [Contributions on your profile](https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile)).
 * 여기에 연속 기록(스트릭)과 팀원 간 비교를 얹으면 "사슬을 끊지 않으려는"
 * 손실 회피 심리가 작동해 몰입도가 올라간다
 * (참고: [The UX And Psychology Of Streaks](https://www.smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/),
 * [Don't Break the Chain](https://thelinuxcode.com/dont-break-the-chain-the-hidden-psychology-behind-coding-streaks/)).
 * 위 출처의 내용은 라이선스 준수를 위해 요약·재구성했다.
 *
 * 날짜는 모두 UTC 기준으로 직접 포맷한다. 서버/클라이언트의 시간대나
 * 로케일이 달라도 같은 문자열이 나와야 하이드레이션 불일치가 없다.
 */

export type Granularity = "daily" | "weekly" | "monthly";

export type Bucket = {
  /** 툴팁/스크린리더용 기간 이름 */
  label: string;
  /** 해결한 문제 수 */
  value: number;
  /** 0(없음) ~ 4(많음) */
  level: 0 | 1 | 2 | 3 | 4;
};

export type MemberActivity = {
  name: string;
  role: "그룹장" | "멤버";
  /** 본인 계정 여부 */
  isMe: boolean;
  /** 오래된 날짜 → 오늘 순서의 일별 해결 수 */
  daily: number[];
};

/** 스터디별 팀 성취도 카드에 표시할 목업 데이터. */
export type TeamAchievementMock = {
  members: MemberActivity[];
  teamDaily: number[];
  weeklyGoal: number;
};

/** 목업 기준일(오늘). 실제 데이터 연동 시 서버가 준 날짜를 쓴다. */
export const TODAY = "2026-07-29";

const DAY_MS = 86_400_000;
const HISTORY_DAYS = 371; // 53주
const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

const todayUtc = Date.parse(`${TODAY}T00:00:00Z`);

/** mulberry32 — 시드가 같으면 항상 같은 값. 목업 데이터를 고정하기 위해 쓴다. */
function seeded(seed: number) {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
}

type MemberSeed = {
  name: string;
  role: "그룹장" | "멤버";
  isMe?: boolean;
  /** 참여 강도 0~1 */
  intensity: number;
  /** 오늘 활동 여부를 고정한다(스트릭 연출용) */
  activeToday: boolean;
};

const MEMBER_SEEDS: MemberSeed[] = [
  { name: "정지혁", role: "그룹장", intensity: 0.82, activeToday: true },
  { name: "쉬는개발자", role: "멤버", isMe: true, intensity: 0.74, activeToday: true },
  { name: "코딩하는지수", role: "멤버", intensity: 0.66, activeToday: true },
  { name: "backend_kim", role: "멤버", intensity: 0.52, activeToday: false },
  { name: "algo_lee", role: "멤버", intensity: 0.38, activeToday: true },
];

function dailyCounts(memberIndex: number, seed: MemberSeed, seedOffset = 0) {
  const counts: number[] = [];

  for (let i = 0; i < HISTORY_DAYS; i += 1) {
    const date = new Date(todayUtc - (HISTORY_DAYS - 1 - i) * DAY_MS);
    const weekday = date.getUTCDay();
    const roll = seeded(seedOffset + memberIndex * 7919 + i * 31);

    // 최근일수록 조금씩 더 활발하게, 주말은 덜 활발하게.
    const recency = 0.55 + (0.45 * i) / (HISTORY_DAYS - 1);
    const weekendPenalty = weekday === 0 || weekday === 6 ? 0.45 : 1;
    const chance = seed.intensity * recency * weekendPenalty;

    if (roll > chance) {
      counts.push(0);
      continue;
    }

    const volume = seeded(seedOffset + memberIndex * 104_729 + i * 97);
    counts.push(1 + Math.floor(volume * volume * 6));
  }

  // 오늘 칸은 연출을 위해 고정한다.
  counts[counts.length - 1] = seed.activeToday
    ? Math.max(1, counts[counts.length - 1])
    : 0;

  return counts;
}

function createTeamAchievementMock(
  memberSeeds: MemberSeed[],
  weeklyGoal: number,
  seedOffset: number,
): TeamAchievementMock {
  const members = memberSeeds.map((seed, index) => ({
    name: seed.name,
    role: seed.role,
    isMe: Boolean(seed.isMe),
    daily: dailyCounts(index, seed, seedOffset),
  }));

  return {
    members,
    teamDaily: members[0].daily.map((_, dayIndex) =>
      members.reduce((sum, member) => sum + member.daily[dayIndex], 0),
    ),
    weeklyGoal,
  };
}

export const TEAM_ACHIEVEMENT_MOCKS: Record<string, TeamAchievementMock> = {
  "알고리즘-스터디": createTeamAchievementMock(MEMBER_SEEDS, 60, 0),
  "CS-면접-스터디": createTeamAchievementMock(
    [
      { name: "면접왕", role: "그룹장", intensity: 0.68, activeToday: true },
      { name: "쉬는개발자", role: "멤버", isMe: true, intensity: 0.57, activeToday: true },
      { name: "network_park", role: "멤버", intensity: 0.48, activeToday: false },
      { name: "db_choi", role: "멤버", intensity: 0.63, activeToday: true },
    ],
    36,
    20_000,
  ),
  "리액트-딥다이브": createTeamAchievementMock(
    [
      { name: "react_ha", role: "그룹장", intensity: 0.71, activeToday: true },
      { name: "쉬는개발자", role: "멤버", isMe: true, intensity: 0.42, activeToday: false },
      { name: "frontend_yun", role: "멤버", intensity: 0.61, activeToday: true },
      { name: "hooks_kim", role: "멤버", intensity: 0.55, activeToday: true },
      { name: "jsx_lee", role: "멤버", intensity: 0.36, activeToday: false },
      { name: "state_song", role: "멤버", intensity: 0.47, activeToday: true },
    ],
    48,
    40_000,
  ),
};

/* ---------- 날짜 포맷 (UTC 고정) ---------- */

function dateAt(dayIndex: number) {
  return new Date(todayUtc - (HISTORY_DAYS - 1 - dayIndex) * DAY_MS);
}

function formatDay(date: Date) {
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 (${
    WEEKDAY[date.getUTCDay()]
  })`;
}

function formatMonth(date: Date) {
  return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월`;
}

/* ---------- 단위별 집계 ---------- */

const CELL_COUNT: Record<Granularity, number> = {
  daily: 30,
  weekly: 26,
  monthly: 12,
};

/** 단위별 농도 경계값. 기간이 길수록 누적량이 크므로 기준도 커진다. */
const LEVEL_STEPS: Record<Granularity, [number, number, number, number]> = {
  daily: [1, 2, 4, 6],
  weekly: [1, 6, 12, 20],
  monthly: [1, 20, 45, 75],
};

function toLevel(value: number, granularity: Granularity): Bucket["level"] {
  if (value <= 0) return 0;

  const [, low, mid, high] = LEVEL_STEPS[granularity];
  if (value >= high) return 4;
  if (value >= mid) return 3;
  if (value >= low) return 2;
  return 1;
}

/** 일별 배열을 선택한 단위의 칸 목록으로 접는다. */
export function toBuckets(daily: number[], granularity: Granularity): Bucket[] {
  if (granularity === "daily") {
    const start = daily.length - CELL_COUNT.daily;

    return daily.slice(start).map((value, i) => ({
      label: formatDay(dateAt(start + i)),
      value,
      level: toLevel(value, "daily"),
    }));
  }

  if (granularity === "weekly") {
    const buckets: Bucket[] = [];
    const start = daily.length - CELL_COUNT.weekly * 7;

    for (let week = 0; week < CELL_COUNT.weekly; week += 1) {
      const from = start + week * 7;
      const value = daily
        .slice(from, from + 7)
        .reduce((sum, count) => sum + count, 0);

      buckets.push({
        label: `${formatDay(dateAt(from)).replace(/ \(.\)$/, "")} 주`,
        value,
        level: toLevel(value, "weekly"),
      });
    }

    return buckets;
  }

  // 월간 — 달력상의 월 단위로 묶는다.
  const totals = new Map<string, number>();

  daily.forEach((value, i) => {
    const date = dateAt(i);
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
    totals.set(key, (totals.get(key) ?? 0) + value);
  });

  const months: Bucket[] = [];
  const cursor = new Date(todayUtc);

  for (let back = CELL_COUNT.monthly - 1; back >= 0; back -= 1) {
    const date = new Date(
      Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() - back, 1),
    );
    const value = totals.get(`${date.getUTCFullYear()}-${date.getUTCMonth()}`) ?? 0;

    months.push({
      label: formatMonth(date),
      value,
      level: toLevel(value, "monthly"),
    });
  }

  return months;
}

/* ---------- 스트릭 ---------- */

/** 오늘부터 거꾸로 세는 연속 기록. 오늘이 비어 있으면 0. */
export function currentStreak(daily: number[]) {
  let streak = 0;

  for (let i = daily.length - 1; i >= 0; i -= 1) {
    if (daily[i] <= 0) break;
    streak += 1;
  }

  return streak;
}

export function bestStreak(daily: number[]) {
  let best = 0;
  let run = 0;

  daily.forEach((value) => {
    run = value > 0 ? run + 1 : 0;
    if (run > best) best = run;
  });

  return best;
}

export const GRANULARITY_LABEL: Record<Granularity, string> = {
  daily: "일간",
  weekly: "주간",
  monthly: "월간",
};

export const GRANULARITY_RANGE: Record<Granularity, string> = {
  daily: "최근 30일",
  weekly: "최근 26주",
  monthly: "최근 12개월",
};

export const UNIT_NOUN: Record<Granularity, string> = {
  daily: "일",
  weekly: "주",
  monthly: "개월",
};
