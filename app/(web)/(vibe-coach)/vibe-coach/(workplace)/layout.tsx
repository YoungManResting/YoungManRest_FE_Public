import { StudyMobileNavigationProvider } from "@/components/study/study-mobile-navigation";

/** 대상별 문제 풀이 화면에서만 모바일 패널 탐색 상태를 제공한다. */
export default function VibeCoachWorkplaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <StudyMobileNavigationProvider>{children}</StudyMobileNavigationProvider>
    </div>
  );
}
