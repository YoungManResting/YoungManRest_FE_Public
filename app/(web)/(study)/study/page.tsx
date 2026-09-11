import {
  SiteAccountActions,
  SiteBrand,
  SiteLoginButton,
} from "@/components/layout/site-header";
import { StudyHome } from "@/components/study/study-home";
import { StudyHeader } from "@/components/study/study-header";
import { getSessionUser } from "@/lib/session";

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getSessionUser();
  const searchQuery = (await searchParams).q?.trim() ?? "";

  return (
    <>
      <StudyHeader
        brand={<SiteBrand dark />}
        rightActions={
          user?.authenticated ? <SiteAccountActions dark /> : <SiteLoginButton />
        }
      />
      <StudyHome
        isAuthenticated={user?.authenticated ?? false}
        nickname={user?.nickname}
        searchQuery={searchQuery}
      />
    </>
  );
}
