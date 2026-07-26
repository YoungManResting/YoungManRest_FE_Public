import {
  BracketsIcon,
  CalendarIcon,
  NotebookIcon,
  PullRequestIcon,
  TrophyIcon,
  UsersIcon,
} from "@/components/icons";
import { Reveal } from "./reveal";
import { SectionHeading } from "./ui";

const FEATURES = [
  {
    icon: BracketsIcon,
    title: "오늘의 문제 큐레이션",
    body: "유형과 난이도를 정해두면 매일 풀 문제가 준비됩니다. 백준·프로그래머스 링크는 그대로.",
    meta: "queue.today() → 3 problems",
  },
  {
    icon: PullRequestIcon,
    title: "PR 기반 코드 리뷰",
    body: "풀이를 올리면 스터디원이 diff 위에 코멘트를 남깁니다. 리뷰가 끝나면 자동으로 머지.",
    meta: "review: 2 comments · 1 approve",
  },
  {
    icon: CalendarIcon,
    title: "일정과 출석",
    body: "반복 일정, 리마인더, 출석 체크를 한 화면에서. 다음 모임이 언제인지 다시 묻지 않게.",
    meta: "next: 월 21:00 (D-1)",
  },
  {
    icon: NotebookIcon,
    title: "회고와 오답 노트",
    body: "주간 회고는 마크다운으로, 틀린 문제는 복습 큐로. 기록이 그대로 포트폴리오가 됩니다.",
    meta: "retro/2026-07-4주차.md",
  },
  {
    icon: UsersIcon,
    title: "스터디원 모집과 규칙",
    body: "모집 공고와 초대 링크, 참여 규칙과 벌금 정산까지 스터디 운영에 필요한 것들.",
    meta: "members: 4/6 · open",
  },
  {
    icon: TrophyIcon,
    title: "쌓이는 성장 기록",
    body: "푼 문제와 리뷰 활동이 잔디처럼 누적됩니다. 공백이 아니라 준비 기간이었다는 증거.",
    meta: "streak: 21 days",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-t border-white/5 bg-desk-soft px-4 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <SectionHeading
            label="// 기능"
            title={
              <>
                스터디 운영에 드는 잡일을
                <br className="hidden sm:block" /> 에디터 안으로 옮겼습니다
              </>
            }
            description="문제를 고르고, 일정을 알리고, 리뷰를 챙기는 일은 도구가 합니다. 여러분은 문제만 푸세요."
          />
        </Reveal>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body, meta }, i) => (
            <li key={title}>
              <Reveal delay={i * 70} className="h-full">
                <article className="group h-full rounded-xl border border-white/[0.07] bg-white/[0.02] p-6 transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.045]">
                  <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-accent/12 text-accent-soft ring-1 ring-inset ring-accent/25">
                    <Icon className="size-[20px]" />
                  </span>
                  <h3 className="mt-5 text-[17px] font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-white/55">
                    {body}
                  </p>
                  <p className="mt-5 border-t border-white/[0.06] pt-4 font-mono text-[11.5px] text-syn-comment">
                    {meta}
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
