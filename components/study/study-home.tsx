import Link from "next/link";
import { Plus, Users } from "lucide-react";

import { MY_STUDY_GROUPS, studyGroupHref } from "./data";
import { StudyProgressIcon } from "./progress-ring";
import { TeamAchievement } from "./team-achievement";

/**
 * /study 진입 화면. 스터디룸과 같은 셸(좌측 사이드바 + 본문)을 유지하고,
 * 사이드바에는 내가 속한 스터디 그룹 목록을 나열한다.
 */
export function StudyHome() {
  return (
    <div className="flex h-[calc(100dvh-2.5rem)] min-h-[540px] w-full flex-col overflow-hidden bg-code-bg">
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-code-border bg-code-panel md:flex lg:w-60">
          <div className="flex h-9 shrink-0 items-center justify-between px-3 text-[13px] font-semibold uppercase tracking-wide text-code-fg">
            <h2 className="truncate">내 스터디</h2>
            <span className="text-[11.5px] font-normal normal-case tabular-nums text-code-faint">
              {MY_STUDY_GROUPS.length}
            </span>
          </div>

          <nav
            aria-label="내 스터디 그룹"
            className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2"
          >
            {MY_STUDY_GROUPS.map((group) => (
              <Link
                key={group.slug}
                href={studyGroupHref(group.slug)}
                className="flex w-full items-center gap-2 py-[5px] pl-3 pr-2 text-left text-[12.5px] text-code-dim transition-colors hover:bg-code-hover/60 hover:text-code-fg"
              >
                <StudyProgressIcon progress={group.progress} />
                <span className="truncate">{group.name}</span>
                <span className="sr-only">진행률 {group.progress}%</span>
                <span className="ml-auto shrink-0 text-[10.5px] tabular-nums text-code-faint">
                  {group.memberCount}명
                </span>
              </Link>
            ))}
          </nav>

          <div className="shrink-0 border-t border-code-border px-3 py-3">
            <Link
              href="/onboarding/project"
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft"
            >
              <Plus aria-hidden="true" className="size-4" />
              새 스터디 만들기
            </Link>
          </div>
        </aside>

        <div className="thin-scroll flex min-w-0 flex-1 flex-col overflow-y-auto">
          <div className="mx-auto w-full max-w-[860px] px-5 py-10">
            <h1 className="text-[20px] font-semibold text-code-fg">
              내 스터디
            </h1>

            <ul className="mt-6 space-y-2">
              {MY_STUDY_GROUPS.map((group) => (
                <li key={group.slug}>
                  <Link
                    href={studyGroupHref(group.slug)}
                    className="flex items-center gap-3 rounded-xl border border-code-border bg-code-panel px-4 py-3.5 transition-colors hover:border-code-faint hover:bg-code-raised"
                  >
                    <StudyProgressIcon
                      progress={group.progress}
                      className="size-5"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-code-fg">
                        {group.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2 text-[12px] text-code-faint">
                        <span>{group.role}</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <Users aria-hidden="true" className="size-3.5" />
                          {group.memberCount}명
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>진행률 {group.progress}%</span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/onboarding/project"
              className="mt-4 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-code-border text-[13px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg md:hidden"
            >
              <Plus aria-hidden="true" className="size-4" />
              새 스터디 만들기
            </Link>

            <div className="mt-8 space-y-6">
              {MY_STUDY_GROUPS.map((group) => (
                <TeamAchievement
                  key={group.slug}
                  groupName={group.name}
                  groupSlug={group.slug}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
