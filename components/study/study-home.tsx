import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { SearchField } from "@/components/ui/search-field";
import { SITE_ORIGIN } from "@/lib/site";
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
import { StudyGroupCard, StudyGroupCardGrid } from "./study-group-card";
import { StudyJoinRequestProvider } from "./study-join-request-provider";
import { StudyShell, StudySidebar, StudySidebarFooter } from "./study-shell";

const STUDY_FAQS = [
  {
    question: "스터디 그룹은 어떻게 만들 수 있나요?",
    answer:
      "화면 상단의 새 스터디 만들기 버튼에서 이름과 소개를 입력해 만들 수 있습니다. 생성한 사람은 그룹의 소유자가 되어 멤버와 공개 여부를 관리할 수 있습니다.",
  },
  {
    question: "공개 스터디에는 어떻게 참여하나요?",
    answer:
      "공개 스터디 카드에서 가입을 누르면 가입 신청이 전달됩니다. 신청 후에는 카드 버튼과 사이드바에서 승인 대기 상태를 확인할 수 있습니다.",
  },
  {
    question: "가입 신청은 취소할 수 있나요?",
    answer:
      "사이드바의 가입 신청 목록에서 점 세 개 메뉴를 열어 취소할 수 있습니다. 취소하면 해당 스터디 카드에서 다시 가입 신청할 수 있습니다.",
  },
  {
    question: "초대를 받으면 어떻게 되나요?",
    answer:
      "사이드바의 받은 초대 목록에서 수락하거나 거절할 수 있습니다. 수락하면 즉시 내 스터디에 추가됩니다.",
  },
  {
    question: "스터디 공간에서는 무엇을 할 수 있나요?",
    answer:
      "일정과 학습 자료를 함께 관리하고, 문제 풀이 코드와 개인 메모, 댓글 기반의 논의를 같은 공간에서 이어갈 수 있습니다.",
  },
] as const;

const studyStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": `${SITE_ORIGIN}/study#webpage`,
      "@type": "WebPage",
      url: `${SITE_ORIGIN}/study`,
      name: "알고리즘 스터디 - 쉬었음.com",
      description:
        "알고리즘·코딩테스트 스터디를 만들고, 일정 관리와 코드 리뷰를 한곳에서 함께하는 스터디 스페이스.",
      inLanguage: "ko-KR",
      isPartOf: {
        "@id": `${SITE_ORIGIN}/#website`,
      },
    },
    {
      "@id": `${SITE_ORIGIN}/study#faq`,
      "@type": "FAQPage",
      url: `${SITE_ORIGIN}/study`,
      mainEntity: STUDY_FAQS.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      })),
    },
  ],
};

const studyStructuredDataJson = JSON.stringify(studyStructuredData).replace(
  /</g,
  "\\u003c",
);

/**
 * /study 진입 화면. 스터디룸과 같은 셸(좌측 사이드바 + 본문)을 유지하고,
 * 사이드바에는 내가 속한 스터디 그룹 목록을 나열한다.
 */
function matchesSearchQuery(
  group: { studyGroupName: string },
  searchQuery: string,
) {
  if (!searchQuery) return true;

  const normalizedQuery = searchQuery.toLocaleLowerCase("ko-KR");
  return group.studyGroupName.toLocaleLowerCase("ko-KR").includes(normalizedQuery);
}

export async function StudyHome({
  isAuthenticated,
  nickname,
  searchQuery = "",
}: {
  isAuthenticated: boolean;
  nickname?: string | null;
  searchQuery?: string;
}) {
  const [studyGroups, publicStudyGroups, invitations, joinRequests] = await Promise.all([
    isAuthenticated ? getStudyGroups() : Promise.resolve([]),
    getPublicStudyGroups(),
    isAuthenticated ? getMyPendingStudyGroupInvitations() : Promise.resolve([]),
    isAuthenticated ? getMyPendingStudyGroupJoinRequests() : Promise.resolve([]),
  ]);
  const filteredStudyGroups = studyGroups.filter((group) =>
    matchesSearchQuery(group, searchQuery),
  );
  const studyGroupIds = new Set(studyGroups.map((group) => group.studyGroupId));
  const filteredPublicStudyGroups = publicStudyGroups.filter((group) =>
    !studyGroupIds.has(group.studyGroupId) && matchesSearchQuery(group, searchQuery),
  );
  const hasStudyGroups = filteredStudyGroups.length + filteredPublicStudyGroups.length > 0;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: studyStructuredDataJson }}
      />
      <StudyJoinRequestProvider initialJoinRequests={joinRequests}>
        <StudyShell
      sidebar={
        <StudySidebar
          footer={nickname ? <StudySidebarFooter nickname={nickname} /> : undefined}
        >
          <nav
            aria-label="내 스터디 그룹"
            className="thin-scroll min-h-0 flex-1 overflow-y-auto pb-2"
          >
            {isAuthenticated && (
              <>
                {studyGroups.map((group) => (
                  <Link
                    key={group.studyGroupId}
                    href={studyGroupHref(group.studyGroupId)}
                    className="flex w-full items-center gap-2 py-[5px] pl-3 pr-2 text-left text-[12.5px] text-code-dim transition-none hover:transition-colors hover:bg-code-hover/60 hover:text-code-fg"
                  >
                    <span className="truncate">{group.studyGroupName}</span>
                    <span className="sr-only">진행률 100%</span>
                    <StudyProgressIcon progress={100} className="ml-auto size-7 p-1.5" />
                  </Link>
                ))}

                <ReceivedStudyInvitations invitations={invitations} />
                <MyStudyGroupJoinRequests />
              </>
            )}
          </nav>
        </StudySidebar>
      }
    >
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[900px] px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-2 md:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="!text-[34px] font-bold leading-[1.16] tracking-[-0.03em] text-code-fg">
              나에게 맞는 스터디 그룹을 찾아보세요
            </h1>
            {isAuthenticated ? (
              <CreateStudyGroupTrigger className="flex min-h-11 shrink-0 items-center justify-center rounded-full border border-accent bg-accent px-5 font-semibold text-white transition-colors hover:bg-accent-soft md:min-h-9" />
            ) : (
              <Link
                href="/login"
                className="flex min-h-11 shrink-0 items-center justify-center rounded-full border border-accent bg-accent px-5 font-semibold text-white no-underline transition-colors hover:bg-accent-soft md:min-h-9"
              >
                새 스터디 만들기
              </Link>
            )}
          </div>

          <form
            action="/study"
            className="relative mt-5 w-full max-w-md"
            method="get"
            role="search"
          >
            <SearchField
              id="study-group-search"
              defaultValue={searchQuery}
              placeholder="스터디 그룹을 검색해 보세요."
              label="스터디 그룹 검색"
              submitLabel="스터디 그룹 검색"
            />
          </form>

          <section className="mt-10" aria-label="스터디 그룹">
            {hasStudyGroups ? (
              <StudyGroupCardGrid>
                {filteredStudyGroups.map((group) => (
                  <StudyGroupCard
                    key={group.studyGroupId}
                    name={group.studyGroupName}
                    memberCount={group.memberCount}
                    capacity={group.capacity}
                    description={group.description}
                    imageUrl={group.imageUrl}
                    action={
                      <Link
                        href={studyGroupHref(group.studyGroupId)}
                        className="inline-flex min-h-9 items-center justify-center rounded-full border border-accent bg-accent px-5 text-[12px] font-semibold text-white transition-colors hover:bg-accent-soft"
                      >
                        입장
                      </Link>
                    }
                  />
                ))}
                {filteredPublicStudyGroups.map((group) => (
                  <StudyGroupCard
                    key={group.studyGroupId}
                    name={group.studyGroupName}
                    memberCount={group.memberCount}
                    capacity={group.capacity}
                    description={group.description}
                    imageUrl={group.imageUrl}
                    action={
                      isAuthenticated ? (
                        <StudyGroupJoinRequestButton
                          studyGroupId={group.studyGroupId}
                          studyGroupName={group.studyGroupName}
                        />
                      ) : (
                        <Link
                          href="/login"
                          className="inline-flex min-h-9 items-center justify-center rounded-full border border-accent bg-accent px-5 text-[12px] font-semibold text-white no-underline transition-colors hover:bg-accent-soft"
                        >
                          가입
                        </Link>
                      )
                    }
                  />
                ))}
              </StudyGroupCardGrid>
            ) : (
              <p className="rounded-xl border border-dashed border-code-border px-4 py-10 text-center text-[13px] text-code-dim">
                {searchQuery ? "검색 결과가 없습니다." : "등록된 스터디가 없습니다."}
              </p>
            )}
          </section>

          <section className="mt-24 pb-8" aria-labelledby="study-faq-heading">
            <h2
              id="study-faq-heading"
              className="text-[26px] font-bold leading-[1.2] tracking-[-0.03em] text-code-fg md:text-[30px]"
            >
              코딩테스트 스터디 FAQ
            </h2>

            <div className="mt-12">
              {STUDY_FAQS.map(({ answer, question }) => (
                <details key={question} className="group">
                  <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-sm font-semibold leading-normal text-code-fg transition-colors hover:text-accent group-open:text-accent [&::-webkit-details-marker]:hidden md:py-[18px] md:text-[15px]">
                    <span>{question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-5 shrink-0 text-code-faint transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-accent"
                    />
                  </summary>
                  <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-code-dim md:text-[15px]">
                    {answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
        </StudyShell>
      </StudyJoinRequestProvider>
    </>
  );
}
