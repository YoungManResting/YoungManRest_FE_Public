import { Search } from "lucide-react";

export function CommunityPostSearch({
  searchQuery = "",
  action = "",
}: {
  searchQuery?: string;
  action?: string;
}) {
  return (
    <form action={action} className="relative min-w-0 flex-1" method="get" role="search">
      <label className="sr-only" htmlFor="community-post-search">
        게시글 검색
      </label>
      <input
        id="community-post-search"
        name="q"
        type="text"
        defaultValue={searchQuery}
        enterKeyHint="search"
        maxLength={100}
        placeholder="게시글을 검색해 보세요."
        className="h-9 w-full rounded-full border border-[#e5e8eb] bg-white px-3 pr-10 text-sm text-[#333d4b] outline-none placeholder:text-[#8b95a1] focus:border-[#3182f6]"
      />
      <button
        type="submit"
        aria-label="게시글 검색"
        className="absolute right-3 top-1/2 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center text-[#6b7684]"
      >
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}
