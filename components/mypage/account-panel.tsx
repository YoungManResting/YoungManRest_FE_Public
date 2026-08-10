import {
  LogOutItem,
  WithdrawSection,
} from "@/components/mypage/account-actions";
import { MyPageItem, MyPageSection } from "@/components/mypage/my-page-section";
import type { CurrentUser } from "@/lib/api";

export function AccountPanel({ user }: { user: CurrentUser | null }) {
  return (
    <div className="space-y-8">
      <MyPageSection title="계정">
        <MyPageItem title="닉네임" value={user?.nickname ?? "-"} />
        <MyPageItem title="가입 경로" value="GitHub" />
        <LogOutItem />
      </MyPageSection>

      <WithdrawSection nickname={user?.nickname ?? null} />
    </div>
  );
}
