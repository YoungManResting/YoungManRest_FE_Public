import Link from "next/link";
import { House, Plus } from "lucide-react";

import { MY_STUDY_GROUPS, studyGroupHref } from "./data";
import { ReceivedStudyInvitations } from "./received-study-invitations";
import { StudyProgressIcon } from "./progress-ring";
import { StudyShell, StudySidebar, StudySidebarHeader } from "./study-shell";
import { TeamAchievement } from "./team-achievement";

/**
 * /study 진입 화면. 스터디룸과 같은 셸(좌측 사이드바 + 본문)을 유지하고,
 * 사이드바에는 내가 속한 스터디 그룹 목록을 나열한다.
 */
export function StudyHome() {
  return (
    <StudyShell
      sidebar={
        <StudySidebar>
          <StudySidebarHeader
            href="/"
            label="홈으로 이동"
            title="내 스터디"
            icon={
              <House
                aria-hidden="true"
                className="size-[18px]"
                strokeWidth={1.8}
              />
            }
            trailing={
              <span className="text-[11.5px] font-normal normal-case tabular-nums text-code-faint">
                {MY_STUDY_GROUPS.length}
              </span>
            }
          />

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

            <ReceivedStudyInvitations />
          </nav>

          <div className="shrink-0 border-t border-code-border px-3 py-3">
            <Link
              href="/onboarding/repository"
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft"
            >
              <Plus aria-hidden="true" className="size-4" />새 스터디 만들기
            </Link>
          </div>
        </StudySidebar>
      }
    >
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[860px] px-5 py-10">
          <h1 className="text-[20px] font-semibold text-code-fg">내 스터디</h1>

          <Link
            href="/onboarding/repository"
            className="mt-4 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-code-border text-[13px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:text-code-fg md:hidden"
          >
            <Plus aria-hidden="true" className="size-4" />새 스터디 만들기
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
    </StudyShell>
  );
}
