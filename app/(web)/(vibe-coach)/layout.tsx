import { SiteHeader } from "@/components/layout/site-header";
import { StudyMobileNavigationProvider } from "@/components/study/study-mobile-navigation";
import { getVibeCoachAudiences } from "@/lib/vibe-coach/server-api";
import { vibeCoachAudienceHref } from "@/lib/vibe-coach/urls";

export default async function VibeCoachLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const audiences = await getVibeCoachAudiences();

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#fafafd] [--color-accent-soft:#0063c1] [--color-code-bg:#ffffff] [--color-code-border:#e4e5e6] [--color-code-panel:#fafafd]">
      <StudyMobileNavigationProvider>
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
        {children}
      </StudyMobileNavigationProvider>
    </div>
  );
}
