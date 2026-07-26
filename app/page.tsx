import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Cta } from "@/components/landing/cta";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { Review } from "@/components/landing/review";
import { Schedule } from "@/components/landing/schedule";
import { LandingShell } from "@/components/landing/shell";
import { Steps } from "@/components/landing/steps";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-0 flex-1 flex-col">
      <SiteHeader />
      <main className="flex min-h-0 flex-1 flex-col">
        {/* 좌측 탐색기(섹션 목록) + 편집기 영역(랜딩 콘텐츠) */}
        <LandingShell>
          <Hero />
          <Features />
          <Schedule />
          <Review />
          <Steps />
          <Cta />
          <SiteFooter />
        </LandingShell>
      </main>
    </div>
  );
}
