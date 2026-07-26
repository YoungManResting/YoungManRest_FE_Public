import { CheckIcon } from "@/components/icons";
import { Reveal } from "./reveal";
import { Panel, SectionHeading } from "./ui";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 2026년 7월 — the 1st falls on a Wednesday. */
const LEADING_BLANKS = 3;
const DAYS_IN_MONTH = 31;
const TODAY = 26;
const STUDY_DAYS = new Set([1, 3, 6, 8, 10, 13, 15, 17, 20, 22, 24, 27, 29, 31]);

const UPCOMING = [
  {
    date: "7월 27일",
    weekday: "월",
    time: "21:00",
    title: "이분 탐색 3문제",
    note: "발표 · 나",
    dday: "D-1",
    accent: true,
  },
  {
    date: "7월 29일",
    weekday: "수",
    time: "21:00",
    title: "DP 심화 2문제",
    note: "발표 · 지현",
    dday: "D-3",
  },
  {
    date: "7월 31일",
    weekday: "금",
    time: "21:00",
    title: "주간 회고 · 모의 면접",
    note: "진행 · 민준",
    dday: "D-5",
  },
];

const MEMBERS = [
  { name: "나", solved: 96, tint: "bg-[#0f8ce8]" },
  { name: "지현", solved: 88, tint: "bg-[#8b7bf7]" },
  { name: "민준", solved: 75, tint: "bg-[#4bd6a5]" },
  { name: "서연", solved: 100, tint: "bg-[#ffb347]" },
];

const STREAK = [3, 2, 3, 0, 3, 1, 2, 3, 3, 2, 0, 3, 2, 3, 3, 1, 2, 3, 3, 2, 3];

const STREAK_TINT = [
  "bg-white/[0.06]",
  "bg-[#0e4429]",
  "bg-[#26a641]",
  "bg-[#39d353]",
];

function Calendar() {
  const cells = [
    ...Array.from({ length: LEADING_BLANKS }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-[15px] font-semibold text-white">
          2026년 <span className="text-accent-soft">7월</span>
        </p>
        <p className="font-mono text-[11.5px] text-code-faint">월 · 수 · 금 21:00</p>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className={`pb-2 text-[11px] font-medium ${
              i === 0 ? "text-[#ff7b72]/70" : "text-code-faint"
            }`}
          >
            {day}
          </div>
        ))}

        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;

          const isStudy = STUDY_DAYS.has(day);
          const isToday = day === TODAY;
          const isPast = day < TODAY;

          return (
            <div
              key={day}
              className={`relative flex h-9 flex-col items-center justify-center rounded-md text-[12.5px] transition-colors sm:h-10 ${
                isToday
                  ? "bg-accent/20 font-semibold text-white ring-1 ring-inset ring-accent-soft/70"
                  : isStudy
                    ? "bg-white/[0.04] text-code-fg hover:bg-white/[0.08]"
                    : "text-code-faint hover:bg-white/[0.04]"
              }`}
            >
              <span className="tabular-nums">{day}</span>
              {isStudy && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1.5 size-1 rounded-full ${
                    isPast ? "bg-[#39d353]" : "bg-accent-soft"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/[0.06] pt-3.5 font-mono text-[11px] text-code-faint">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#39d353]" /> 완료
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-accent-soft" /> 예정
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-accent/40 ring-1 ring-accent-soft/60" />{" "}
          오늘
        </span>
      </div>
    </div>
  );
}

export function Schedule() {
  return (
    <section
      id="schedule"
      className="scroll-mt-16 border-t border-white/5 px-4 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHeading
            label="// 일정 관리"
            title="다음 모임이 언제인지, 모두가 알고 있습니다"
            description="반복 일정 하나만 등록해두면 발표 순서와 출석, 리마인더가 알아서 돌아갑니다."
          />
        </Reveal>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <Panel title="스터디-캘린더.tsx — 쉬었음-스터디">
              <Calendar />
            </Panel>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal delay={90}>
              <Panel title="다가오는 일정" bodyClassName="divide-y divide-white/[0.05]">
                {UPCOMING.map((item) => (
                  <div
                    key={item.date}
                    className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-white/[0.03] sm:px-5"
                  >
                    <div className="w-14 shrink-0 text-center">
                      <p className="font-mono text-[11px] text-code-faint">
                        {item.weekday}
                      </p>
                      <p
                        className={`font-mono text-[13px] ${
                          item.accent ? "text-accent-soft" : "text-code-dim"
                        }`}
                      >
                        {item.date.replace("7월 ", "")}일
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] text-white/90">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[11.5px] text-code-faint">
                        {item.time} · {item.note}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] ${
                        item.accent
                          ? "bg-accent/20 text-accent-soft ring-1 ring-inset ring-accent/30"
                          : "bg-white/[0.05] text-code-faint"
                      }`}
                    >
                      {item.dday}
                    </span>
                  </div>
                ))}
              </Panel>
            </Reveal>

            <Reveal delay={160}>
              <Panel
                title="출석 · 진행률"
                right={
                  <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#73c991]">
                    <CheckIcon className="size-3.5" />
                    21일 연속
                  </span>
                }
              >
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap gap-1" aria-hidden="true">
                    {STREAK.map((level, i) => (
                      <span
                        key={i}
                        className={`size-[13px] rounded-[3px] ${STREAK_TINT[level]}`}
                      />
                    ))}
                  </div>

                  <ul className="mt-5 space-y-3">
                    {MEMBERS.map((member) => (
                      <li key={member.name} className="flex items-center gap-3">
                        <span className="w-9 shrink-0 text-[13px] text-white/80">
                          {member.name}
                        </span>
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <span
                            className={`block h-full rounded-full ${member.tint}`}
                            style={{ width: `${member.solved}%` }}
                          />
                        </span>
                        <span className="w-10 shrink-0 text-right font-mono text-[11.5px] tabular-nums text-code-faint">
                          {member.solved}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Panel>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
