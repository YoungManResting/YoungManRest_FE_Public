import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { StudyHero } from "@/components/landing/study-hero";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="flex-1">
        <StudyHero />
      </main>
      <SiteFooter />
    </div>
  );
}
