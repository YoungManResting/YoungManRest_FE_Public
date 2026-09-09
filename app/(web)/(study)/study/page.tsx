import {
  SiteAccountActions,
  SiteBrand,
  SiteLoginButton,
} from "@/components/layout/site-header";
import { StudyHome } from "@/components/study/study-home";
import { StudyHeader } from "@/components/study/study-header";
import { getSessionUser } from "@/lib/session";

export default async function StudyPage() {
  const user = await getSessionUser();

  return (
    <>
      <StudyHeader
        brand={<SiteBrand dark />}
        rightActions={
          user?.authenticated ? <SiteAccountActions dark /> : <SiteLoginButton />
        }
      />
      <StudyHome isAuthenticated={user?.authenticated ?? false} />
    </>
  );
}
