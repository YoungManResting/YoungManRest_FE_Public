import Link from "next/link";

import { SiteLoginButton } from "@/components/layout/site-header";
import {
  getMyPendingStudyGroupInvitations,
  getMyPendingStudyGroupJoinRequests,
  getPublicStudyGroups,
  getStudyGroups,
} from "@/lib/study/server-api";

import { studyGroupHref } from "@/lib/study/workspace";
import { CreateStudyGroupTrigger } from "./create-study-group-trigger";
import { StudyGroupJoinRequestButton } from "./study-group-join-request-button";
import { MyStudyGroupJoinRequests } from "./my-study-group-join-requests";
import { ReceivedStudyInvitations } from "./received-study-invitations";
import { StudyProgressIcon } from "./progress-ring";
import { StudyShell, StudySidebar } from "./study-shell";

/**
 * /study 진입 화면. 스터디룸과 같은 셸(좌측 사이드바 + 본문)을 유지하고,
 * 사이드바에는 내가 속한 스터디 그룹 목록을 나열한다.
 */
export async function StudyHome({ isAuthenticated }: { isAuthenticated: boolean }) {
  if (!isAuthenticated) {
    return (
      <StudyShell sidebar={<StudySidebar><div className="px-4 py-6 text-sm leading-6 text-code-dim"><p className="mb-4">로그인하고 내 스터디를 확인하세요.</p><SiteLoginButton /></div></StudySidebar>}>
        <div className="flex min-h-0 flex-1 items-center justify-center px-5 py-10">
          <section className="max-w-sm text-center">
            <h1 className="!text-[34px] font-bold leading-[1.16] tracking-[-0.03em] text-code-fg">
              나에게 맞는 스터디 그룹을 찾아보세요
            </h1>
            <p className="mt-3 text-sm leading-6 text-code-dim">
              로그인하고 스터디를 만들거나 참여해 보세요.
            </p>
            <div className="mt-6 flex justify-center">
              <SiteLoginButton dark />
            </div>
          </section>
        </div>
      </StudyShell>
    );
  }

  const [studyGroups, publicStudyGroups, invitations, joinRequests] = await Promise.all([
    getStudyGroups(),
    getPublicStudyGroups(),
    getMyPendingStudyGroupInvitations(),
    getMyPendingStudyGroupJoinRequests(),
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
                className="flex w-full items-center gap-2 py-[5px] pl-3 pr-2 text-left text-[12.5px] text-code-dim transition-none hover:transition-colors hover:bg-code-hover/60 hover:text-code-fg"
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
            <MyStudyGroupJoinRequests joinRequests={joinRequests} />
          </nav>
        </StudySidebar>
      }
    >
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[860px] px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-5 md:py-10">
          <h1 className="!text-[34px] font-bold leading-[1.16] tracking-[-0.03em] text-code-fg">
            나에게 맞는 스터디 그룹을 찾아보세요
          </h1>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-semibold text-code-fg">내 스터디</h2>
            <CreateStudyGroupTrigger className="flex min-h-11 shrink-0 items-center justify-center rounded-md border border-accent bg-accent px-4 font-semibold text-white transition-colors hover:bg-accent-soft md:min-h-9" />
          </div>

          <div className="mt-8 space-y-2">
            {studyGroups.map((group) => (
              <Link
                key={group.studyGroupId}
                href={studyGroupHref(group.studyGroupId)}
                className="flex items-center gap-3 rounded-md border border-code-border bg-code-panel px-4 py-3 text-[13px] font-semibold text-code-fg transition-none hover:transition-colors hover:bg-code-hover"
              >
                <StudyProgressIcon progress={100} className="size-5" />
                <span className="min-w-0 flex-1 truncate">{group.studyGroupName}</span>
                <span className="shrink-0 text-[11.5px] font-normal text-code-faint">
                  {group.memberCount}명
                </span>
              </Link>
            ))}
          </div>

          <section className="mt-10" aria-labelledby="public-study-groups-heading">
            <h2
              id="public-study-groups-heading"
              className="text-[18px] font-semibold text-code-fg"
            >
              공개 스터디
            </h2>
            <div className="mt-4 space-y-2">
              {publicStudyGroups.map((group) => (
                <div
                  key={group.studyGroupId}
                  className="flex items-center gap-3 rounded-md border border-code-border bg-code-panel px-4 py-3 text-[13px] font-semibold text-code-fg"
                >
                  <StudyProgressIcon progress={100} className="size-5" />
                  <span className="min-w-0 flex-1 truncate">
                    {group.studyGroupName}
                  </span>
                  <span className="shrink-0 text-[11.5px] font-normal text-code-faint">
                    {group.memberCount}명
                  </span>
                  <StudyGroupJoinRequestButton
                    studyGroupId={group.studyGroupId}
                    studyGroupName={group.studyGroupName}
                  />
                </div>
              ))}
              {publicStudyGroups.length === 0 && (
                <p className="py-3 text-[13px] text-code-dim">
                  공개 스터디가 없습니다.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </StudyShell>
  );
}
