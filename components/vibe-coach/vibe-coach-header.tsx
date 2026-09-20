import { SiteHeader } from "@/components/layout/site-header";
import { getVibeCoachAudiences } from "@/lib/vibe-coach/server-api";
import { vibeCoachAudienceHref } from "@/lib/vibe-coach/urls";

/** 바이브코치 공통 헤더. 높이가 고정된 레이아웃에서도 줄어들지 않게 shrink-0으로 감싼다. */
export async function VibeCoachHeader() {
  const audiences = await getVibeCoachAudiences();

  return (
    <div className="shrink-0">
      <SiteHeader
        brandTitle="바이브코치"
        brandHref="/vibe-coach"
        navigationTextSize="base"
        navigationAlignment="center"
        navigationItems={[
          ...(audiences ?? []).map((audience) => ({
            label: audience.name,
            href: vibeCoachAudienceHref(audience.slug),
          })),
          { label: "더보기", href: "/" },
        ]}
      />
    </div>
  );
}
