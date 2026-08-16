export function WebviewCommunityPostPage({
  categoryLabel,
  title,
}: {
  categoryLabel: string;
  title: string;
}) {
  return (
    <article className="webview-content mx-auto w-full max-w-[720px] flex-1 px-5 pb-16 pt-12 text-[#191f28]">
      <p className="text-sm font-semibold text-[#3182f6]">{categoryLabel}</p>
      <h1 className="mt-3 text-3xl font-bold leading-[1.35] tracking-[-0.035em]">
        {title}
      </h1>
      <div className="mt-7 border-t border-[#e5e8eb] pt-7 text-base leading-7 text-[#4e5968]">
        <p>커뮤니티 게시글 상세 내용입니다.</p>
      </div>
    </article>
  );
}
