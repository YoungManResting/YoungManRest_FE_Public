import Link from "next/link";

import { MyPageSection } from "@/components/my-page/my-page-section";
import { getStudyGroups } from "@/lib/study/server-api";

import { StudyGroupNavigation } from "./study-group-navigation";

export async function StudyHome() {
  const studyGroups = await getStudyGroups();

  return (
    <div className="webview-content w-full flex-1">
      <StudyGroupNavigation>
        <div className="space-y-4">
          {studyGroups.length === 0 ? (
            <p className="px-5 py-5 text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]">
              아직 가입한 스터디가 없어요.
            </p>
          ) : (
            studyGroups.map((studyGroup) => (
              <MyPageSection
                key={studyGroup.studyGroupId}
                title={studyGroup.studyGroupName}
                className="bg-[#F2F2F7]"
              >
                <Link
                  href={`/webview/study/${studyGroup.studyGroupId}`}
                  className="block px-5 py-3 text-[13px] font-medium tracking-[-0.01em] text-[#6b7684]"
                >
                  {studyGroup.memberCount}명 참여 중
                </Link>
              </MyPageSection>
            ))
          )}
        </div>
      </StudyGroupNavigation>
    </div>
  );
}
