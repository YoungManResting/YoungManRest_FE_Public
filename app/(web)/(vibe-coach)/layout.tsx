/**
 * 바이브코치 공통 테마 스코프.
 * 높이·스크롤 정책은 하위 (root)/(workplace) 레이아웃이 각각 소유한다.
 */
export default function VibeCoachLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex w-full flex-1 flex-col bg-[#fafafd] [--color-accent-soft:#0063c1] [--color-code-bg:#ffffff] [--color-code-border:#e4e5e6] [--color-code-panel:#fafafd]">
      {children}
    </div>
  );
}
