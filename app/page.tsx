import { SiteFooter } from "@/components/layout/site-footer";
import { Cta } from "@/components/landing/cta";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { Review } from "@/components/landing/review";
import { Schedule } from "@/components/landing/schedule";
import { Steps } from "@/components/landing/steps";

export default function Home() {
  return (
    <>
      <main className="flex-1">
        <Hero />
        <Features />
        <Schedule />
        <Review />
        <Steps />
        <Cta />
      </main>
      <SiteFooter />
    </>
  );
}
