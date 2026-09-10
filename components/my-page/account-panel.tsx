import {
  LogOutItem,
  WithdrawSection,
} from "@/components/my-page/account-actions";
import { NicknameChangeItem } from "@/components/my-page/nickname-change-item";
import { MyPageItem, MyPageSection } from "@/components/my-page/my-page-section";
import type { CurrentUser } from "@/lib/auth/api";

const OAUTH_PROVIDER_LABELS = {
  GOOGLE: "Google",
  APPLE: "Apple",
  GITHUB: "GitHub",
} as const;

export function AccountPanel({
  user,
  redirectHref,
}: {
  user: CurrentUser | null;
  redirectHref?: string;
}) {
  return (
    <div className="space-y-4">
      <MyPageSection title="계정">
        <NicknameChangeItem nickname={user?.nickname ?? null} />
        <MyPageItem
          title="가입 경로"
          value={user?.oauthProvider ? OAUTH_PROVIDER_LABELS[user.oauthProvider] : "-"}
        />
        <LogOutItem redirectHref={redirectHref} />
      </MyPageSection>

      <WithdrawSection
        nickname={user?.nickname ?? null}
        redirectHref={redirectHref}
      />
    </div>
  );
}
