import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, Hash, MessageCircle, Search, User } from "lucide-react";

import { formatCommunityPostListDate } from "@/lib/community/date";
import type { CommunityPost } from "@/lib/community/server-api";
import { communityPostHref } from "@/lib/community/post-url";

function PostItem({ post, communityPath }: { post: CommunityPost; communityPath: string }) {
  return (
    <li>
      <Link
        href={communityPostHref(post, communityPath)}
        className={`group grid items-center gap-x-6 gap-y-0 border-b border-[#eef0f3] py-3.5 no-underline sm:gap-x-10 ${
          post.thumbnailUrl ? "grid-cols-[minmax(0,1fr)_130px]" : "grid-cols-1"
        }`}
      >
        <div>
          <h3 className="line-clamp-3 text-[18px] font-semibold leading-[1.4] tracking-[-0.025em] text-[#191f28] transition-colors group-hover:text-[#3182f6]">
            {post.title}
          </h3>
        </div>
        {post.thumbnailUrl && (
          <Image
            src={post.thumbnailUrl}
            alt=""
            aria-hidden="true"
            width={130}
            height={76}
            className="h-[76px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-cover"
          />
        )}
        <footer className="col-span-full mt-2 min-w-0 truncate text-sm text-[#8b95a1]">
          <time className="mr-3 inline-flex items-center gap-1 align-middle" dateTime={post.createdAt}>
            <Clock aria-hidden="true" size={14} />
            {formatCommunityPostListDate(post.createdAt)}
          </time>
          <span className="mr-3 inline-flex items-center gap-1 align-middle">
            <Eye aria-hidden="true" size={14} />
            {post.viewCount}
          </span>
          <span className="mr-3 inline-flex items-center gap-1 align-middle">
            <MessageCircle aria-hidden="true" size={14} />
            {post.commentCount}
          </span>
          <span className="mr-3 inline-flex items-center gap-1 align-middle">
            <User aria-hidden="true" size={14} />
            {post.authorNickname}
          </span>
          {(post.primaryKeywords ?? []).slice(0, 3).map((keyword) => (
            <span className="mr-3 inline-flex items-center gap-1 align-middle" key={keyword}>
              <Hash aria-hidden="true" size={14} />
              {keyword}
            </span>
          ))}
        </footer>
      </Link>
    </li>
  );
}

export function CommunityPostSections({
  categoryLabel,
  posts,
  popularPosts,
  communityPath = "/community",
  showWriteAction = false,
  searchQuery = "",
  isSearching = false,
}: {
  categoryLabel: string;
  posts: CommunityPost[];
  popularPosts?: CommunityPost[];
  communityPath?: string;
  showWriteAction?: boolean;
  searchQuery?: string;
  isSearching?: boolean;
}) {
  return (
    <div className="w-full pb-28">
      <h1 className="sr-only">{isSearching ? "검색결과" : `${categoryLabel} 게시글`}</h1>
      <div className="mb-10 flex gap-3">
        <form action="" className="relative min-w-0 flex-1" method="get" role="search">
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
        {showWriteAction && (
          <Link
            href="/community/write"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#3182f6] px-3 text-sm font-semibold leading-4 text-white transition-colors hover:bg-[#2272e5]"
          >
            글쓰기
          </Link>
        )}
      </div>
      {popularPosts && (
        <section aria-labelledby="popular-posts-heading">
          <h2 id="popular-posts-heading" className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]">
            인기 게시글
          </h2>
          <ul className="mt-5 list-none p-0">
            {popularPosts.map((post) => (
              <PostItem key={post.id} post={post} communityPath={communityPath} />
            ))}
            {popularPosts.length === 0 && (
              <li className="py-7 text-sm font-medium text-[#8b95a1]">인기 게시글이 없습니다.</li>
            )}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="category-posts-heading"
        className={popularPosts ? "pt-24" : ""}
      >
        <h2 id="category-posts-heading" className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]">
          {isSearching ? "검색결과" : `${categoryLabel} 게시글`}
        </h2>
        <ul className="mt-5 list-none p-0">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} communityPath={communityPath} />
          ))}
          {posts.length === 0 && (
            <li className="py-7 text-sm font-medium text-[#8b95a1]">
              {isSearching ? "검색 결과가 없습니다." : "등록된 게시글이 없습니다."}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
