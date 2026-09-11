import { SearchField } from "@/components/ui/search-field";

export function CommunityPostSearch({
  searchQuery = "",
  action = "",
}: {
  searchQuery?: string;
  action?: string;
}) {
  return (
    <form action={action} className="relative min-w-0 flex-1" method="get" role="search">
      <SearchField
        id="community-post-search"
        defaultValue={searchQuery}
        placeholder="게시글을 검색해 보세요."
        label="게시글 검색"
        submitLabel="게시글 검색"
      />
    </form>
  );
}
