import Link from "next/link";

import {
  getReceivedStudyGroupInvitations,
  getStudyGroups,
} from "@/lib/study/server-api";

import { studyGroupHref } from "@/lib/study/workspace";
import { CreateStudyGroupTrigger } from "./create-study-group-trigger";
import { ReceivedStudyInvitations } from "./received-study-invitations";
import { StudyProgressIcon } from "./progress-ring";
import { StudyShell, StudySidebar } from "./study-shell";

/**
 * /study 진입 화면. 스터디룸과 같은 셸(좌측 사이드바 + 본문)을 유지하고,
 * 사이드바에는 내가 속한 스터디 그룹 목록을 나열한다.
 */
export async function StudyHome() {
  const [studyGroups, invitations] = await Promise.all([
    getStudyGroups(),
    getReceivedStudyGroupInvitations(),
  ]);

  return (
    <StudyShell
      sidebar={
        <StudySidebar>
          <nav
            aria-label="내 스터디 그룹"
            className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2"
          >
            {studyGroups.map((group) => (
              <Link
                key={group.studyGroupId}
                href={studyGroupHref(group.studyGroupId)}
                className="flex w-full items-center gap-2 py-[5px] pl-3 pr-2 text-left text-[12.5px] text-code-dim transition-colors hover:bg-code-hover/60 hover:text-code-fg"
              >
                <StudyProgressIcon progress={100} />
                <span className="truncate">{group.studyGroupName}</span>
                <span className="sr-only">진행률 100%</span>
                <span className="ml-auto shrink-0 text-[10.5px] tabular-nums text-code-faint">
                  {group.memberCount}명
                </span>
              </Link>
            ))}

            <ReceivedStudyInvitations invitations={invitations} />
          </nav>

          <div className="shrink-0 border-t border-code-border px-3 py-3">
            <CreateStudyGroupTrigger className="flex h-8 w-full items-center justify-center gap-1.5 rounded border border-accent bg-accent px-4 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft" />
          </div>
        </StudySidebar>
      }
    >
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[860px] px-5 py-10">
          <h1 className="text-[20px] font-semibold text-code-fg">내 스터디</h1>

          <CreateStudyGroupTrigger className="mt-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-code-border text-[13px] font-semibold text-code-dim transition-colors hover:border-code-faint hover:bg-white/[0.05] hover:text-code-fg md:hidden" />

          <div className="mt-8 space-y-2">
            {studyGroups.map((group) => (
              <Link
                key={group.studyGroupId}
                href={studyGroupHref(group.studyGroupId)}
                className="flex items-center gap-3 rounded-md border border-code-border bg-code-panel px-4 py-3 text-[13px] font-semibold text-code-fg transition-colors hover:bg-code-hover"
              >
                <StudyProgressIcon progress={100} className="size-5" />
                <span className="min-w-0 flex-1 truncate">{group.studyGroupName}</span>
                <span className="shrink-0 text-[11.5px] font-normal text-code-faint">
                  {group.memberCount}명
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </StudyShell>
  );
}
