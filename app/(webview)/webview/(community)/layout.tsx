/** 웹뷰 커뮤니티 전용 한국어 줄바꿈 정책. */
export default function WebviewCommunityLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="break-keep [overflow-wrap:anywhere]">{children}</div>;
}
