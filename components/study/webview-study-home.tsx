import { Users } from "lucide-react";

import { MyPageSection } from "@/components/mypage/my-page-section";
import {
  getReceivedStudyGroupInvitations,
  getStudyGroups,
} from "@/lib/study-group-api";

import { WebviewStudyInvitations } from "./webview-study-invitations";

export async function WebviewStudyHome() {
  const [studyGroups, invitations] = await Promise.all([
    getStudyGroups(),
    getReceivedStudyGroupInvitations(),
  ]);

  return (
    <div className="webview-content w-full flex-1">
      <div className="mt-5 space-y-4">
        <MyPageSection title="초대받은 스터디">
          <WebviewStudyInvitations invitations={invitations} />
        </MyPageSection>

        <MyPageSection title="가입한 스터디">
          {studyGroups.length === 0 ? (
            <p className="px-5 py-5 text-[14px] font-medium tracking-[-0.01em] text-[#6b7684]">
              아직 가입한 스터디가 없어요.
            </p>
          ) : (
            <ul>
              {studyGroups.map((studyGroup) => (
                <li
                  key={studyGroup.studyGroupId}
                  className="flex min-h-16 items-center gap-3 px-5 py-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#6b7684]">
                    <Users aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[#333d4b]">
                      {studyGroup.studyGroupName}
                    </p>
                    <p className="mt-0.5 text-[13px] font-medium tracking-[-0.01em] text-[#6b7684]">
                      {studyGroup.memberCount}명 참여 중
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </MyPageSection>
      </div>

    </div>
  );
}
