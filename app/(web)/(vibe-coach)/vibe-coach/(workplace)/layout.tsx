import { StudyMobileNavigationProvider } from "@/components/study/study-mobile-navigation";
import { VibeCoachHeader } from "@/components/vibe-coach/vibe-coach-header";

/**
 * 대상별 문제 풀이 화면.
 * 뷰포트 높이를 확정해 문서 스크롤을 막고, 사이드·메인 패널 내부에만 스크롤이 생기게 한다.
 */
export default function VibeCoachWorkplaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-viewport-workspace
      className="relative isolate flex h-dvh w-full shrink-0 flex-col overflow-hidden md:min-h-[592px]"
    >
      <VibeCoachHeader />
      <StudyMobileNavigationProvider>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </StudyMobileNavigationProvider>
    </div>
  );
}
